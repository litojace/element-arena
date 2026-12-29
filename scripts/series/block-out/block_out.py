"""A prop and a camera of a film, blocked out in Blender: the measure for a
drawing, never the picture itself.

    python block_out.py <scene.json>... --out <folder>

For each scene: <name>.png as the film's camera sees it, with its marks; and
<name>.json: where every corner, mark and shadow lands in the film, and what
hides it. How to write a scene: README.md.
"""

import argparse
import json
from pathlib import Path

import bpy
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

from eye import SMALLER, Eye, world
from room import corners, open_room, place, shine, toward_light

FAR_OFF = 1e5
#: Off a surface, before a ray leaves it again.
CLEAR = 1e-2


def _hit(start: Vector, way: Vector, far: float = FAR_OFF):
    depth = bpy.context.evaluated_depsgraph_get()
    hit, at, out, _, thing, _ = bpy.context.scene.ray_cast(depth, start, way, distance=far)
    if not hit:
        return None
    while thing.parent:
        thing = thing.parent
    return at, out, thing.name


def hidden_by(eye: Eye, at: Vector, through: set[str]) -> str | None:
    """The first thing between the eye and that spot, clear ones not counted."""
    way = at - eye.at
    far, way = way.length - 0.3, way.normalized()
    start = eye.at.copy()
    while (left := far - (start - eye.at).length) > 0:
        met = _hit(start, way, left)
        if met is None:
            return None
        if met[2] not in through:
            return met[2]
        start = met[0] + way * CLEAR
    return None


def shadow_of(at: Vector, light: Vector, own: str) -> tuple[Vector, str] | None:
    """Where the shadow of that spot of `own` falls, and on what."""
    # (From a little toward the light: what stands on the floor starts over it.)
    start = at + light * CLEAR
    while met := _hit(start, -light):
        if met[2] != own:
            return met[0], met[2]
        start = met[0] - light * CLEAR
    return None


def share_seen(eye: Eye, a: Vector, b: Vector) -> float:
    """How much of the way from one spot to the other is seen: 1 square to us, 0
    from its end."""
    p, q = (Vector(eye.film(at)) for at in (a, b))
    ahead = ((a + b) / 2 - eye.at).dot(eye.looks)
    return round((p - q).length / ((a - b).length * eye.far / ahead), 2)


def told(eye: Eye, at: Vector, through: set[str]) -> dict:
    pixel = eye.pixel(at)
    return {
        "film": eye.film(at),
        "pixel": pixel and [round(v) for v in pixel],
        "inPicture": eye.is_in_picture(pixel),
        "hiddenBy": hidden_by(eye, at, through),
    }


def measure(scene: dict, eye: Eye, things: dict) -> dict:
    through = {it["name"] for it in scene["things"] if it.get("clear")}
    spots = {name: world(spot) for name, spot in scene.get("marks", {}).items()}
    for name, (_, _, own) in things.items():
        spots |= {f"{name}: {called}": at for called, at in own.items()}
    found = {
        "corners": {
            name: {called: told(eye, at, through) for called, at in corners(*thing).items()}
            for name, thing in things.items()
            if name in scene.get("corners", [])
        },
        "marks": {name: told(eye, at, through) for name, at in spots.items()},
        "rulers": {
            name: share_seen(eye, *(spots[end] for end in ends))
            for name, ends in scene.get("rulers", {}).items()
        },
        "shadows": {},
    }
    for name in scene.get("shadows", []):
        light = toward_light(scene["light"])
        found["shadows"][name] = {}
        for called, at in corners(*things[name]).items():
            if fell := shadow_of(at, light, name):
                spot, on = fell
                room = [round(v, 1) for v in (spot.x, -spot.y, spot.z)]
                found["shadows"][name][called] = {
                    "room": room,
                    "on": on,
                    **told(eye, spot, through),
                }
    return found


def render(path: Path):
    scene = bpy.context.scene
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def draw_marks(path: Path, found: dict):
    """A ring for each: green if it is in sight, red if something hides it."""
    picture = Image.open(path).convert("RGB")
    pen, font = ImageDraw.Draw(picture), ImageFont.load_default(15)
    spots = list(found["marks"].items())
    spots += [("", it) for shadow in found["shadows"].values() for it in shadow.values()]
    for name, it in spots:
        if not it["inPicture"]:
            continue
        x, y = (v / SMALLER for v in it["pixel"])
        color = (190, 30, 30) if it["hiddenBy"] else (0, 120, 60)
        pen.ellipse((x - 5, y - 5, x + 5, y + 5), outline=color, width=2)
        pen.text((x + 8, y - 9), name, fill=color, font=font, stroke_width=2, stroke_fill="white")
    picture.save(path)


def work_out(scene: dict) -> dict:
    """Builds the scene, and measures it; it stays open for its picture."""
    open_room(scene.get("air", 0.5))
    things = {it["name"]: place(it) for it in scene["things"]}
    for asked in ("corners", "shadows"):
        for name in scene.get(asked, []):
            if name not in things:
                raise ValueError(f"{asked} of {name!r}, which is not in the scene")
    if "light" in scene:
        shine(scene["light"])
    eye = Eye(scene["eye"], scene.get("camera"))
    bpy.context.view_layer.update()
    return measure(scene, eye, things)


def _with(part, differs: dict):
    """A part of a scene with what a try changes; things by their names."""
    if not isinstance(part, list):
        return {**(part or {}), **differs}
    if unknown := differs.keys() - {it["name"] for it in part}:
        raise ValueError(f"a try changes {', '.join(sorted(unknown))}, not in the scene")
    return [{**it, **differs.get(it["name"], {})} for it in part]


def tries_of(scene: dict, name: str) -> dict[str, dict]:
    """The scene, or each of its `tries`: what differs, laid over the rest."""
    tries = scene.pop("tries", None)
    if not tries:
        return {name: scene}
    return {
        f"{name}-{called}": {
            **scene,
            **{part: _with(scene.get(part), it) for part, it in differs.items()},
        }
        for called, differs in tries.items()
    }


def block_out(path: Path, out: Path):
    for name, scene in tries_of(json.loads(path.read_text()), path.stem).items():
        try:
            found = work_out(scene)
        except (KeyError, ValueError) as fault:
            raise SystemExit(f"{path}, {name}: {type(fault).__name__}: {fault}") from fault
        (out / f"{name}.json").write_text(json.dumps(found, indent=1))
        render(out / f"{name}.png")
        draw_marks(out / f"{name}.png", found)
        print(f"{name}: done", flush=True)


if __name__ == "__main__":
    read = argparse.ArgumentParser(description=__doc__)
    read.add_argument("scenes", nargs="+", type=Path)
    read.add_argument("--out", required=True, type=Path)
    asked = read.parse_args()
    asked.out.mkdir(parents=True, exist_ok=True)
    for path in asked.scenes:
        block_out(path, asked.out)
