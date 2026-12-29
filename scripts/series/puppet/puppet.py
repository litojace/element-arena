"""Poses a figure in 3D before it is drawn:

    <venv>/bin/python scripts/series/puppet/puppet.py <pose.json> [...] --out <folder>

For each pose: `<name>.png` from the film's camera, `<name>-above.png`,
`<name>-side.png` and `<name>.json`. Ends with 1 if a pose was refused: a paw
that its arm does not reach, parts that pass through each other, or parts that
should touch and do not. README.md
says how to write a pose and how to get Blender's module.
"""

import argparse
import json
import sys
import time
from math import atan2, degrees
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
import checks
import film_view
import things
from body import Figure

REST = {
    "neck": {"film": [600, 480], "depth": 0},
    "paws": {s: {"body": [k * 13, 0, -31]} for s, k in (("L", -1), ("R", 1))},
    "feet": {s: {"body": [k * 7.3, 0, -35.4]} for s, k in (("L", -1), ("R", 1))},
}


def figure_at_rest(who: str, view) -> dict:
    """How far its own parts are in each other when it only stands."""
    figure = Figure(view, {}, {**REST, "who": who, "drawn": 2}, [])
    return checks.own_overlaps([checks.Solid(p) for p in figure.parts], figure.unit)


def bones_on_film(view, joints, side: str, lean: float) -> dict:
    """The limb as the film's own code wants it: its two bones' turns from
    straight down on that body, and how long each looks (1 is all of it)."""
    seen = [Vector((*view.film(j), 0)) for j in joints]
    out = 1 if side.endswith("R") else -1
    turns, long = [], []
    for a, b, p, q in zip(seen, seen[1:], joints, joints[1:]):
        way = b - a
        turns.append(round((degrees(atan2(way.x, way.y)) + lean) * out, 1))
        true = (q - p).length / view.unit_at(p.y)
        long.append(round(way.length / true, 2) if true else 0)
    return {"upper": turns[0], "fore": turns[1], "looks": long}


def work_out(pose: dict):
    view = film_view.FilmView(pose["place"], pose["camera"])
    standing, faces, held = [], {}, []
    for it in pose["things"]:
        if "held" in it:
            held.append(it)
            continue
        parts, sides = things.STANDING[it["is"]](view, it)
        standing += parts
        faces |= sides
    figure = Figure(view, faces, pose["figure"], held)
    parts = standing + figure.parts
    solids = [checks.Solid(p) for p in parts]
    eye = Vector((view.eye[0], -view.focal, view.high))
    lean = pose["figure"].get("body", {}).get("lean", 0)
    own = {
        f"{limb}{s}": {f"{part}{s}" for part in names}
        for limb, names in (("arm", ("upperArm", "forearm")), ("leg", ("leg", "foot")))
        for s in "LR"
    }
    found = checks.crossings(solids, figure.unit, figure_at_rest(figure.who, view))
    report = {
        "refused": figure.refused,
        "through": found,
        "apart": checks.gaps(solids, figure.unit, pose.get("touches", [])),
        "bared": checks.bared(
            next(solid for solid in solids if solid.part.name == "torso"),
            figure.drawn_joints(),
            figure.unit,
        ),
        "notes": figure.notes,
        "limbs": {
            name: {
                "film": [[round(v, 1) for v in view.film(j)] for j in joints],
                "pixels": [[round(v) for v in view.pixel(j)] for j in joints],
                "depth": [round(j.y, 1) for j in joints],
                "hiddenBy": [checks.hidden_by(solids, eye, j, own[name]) for j in joints],
                "bones": bones_on_film(view, joints, name, lean),
            }
            for name, joints in figure.limbs.items()
        },
        "order": checks.order(solids, view),
    }
    return view, figure, parts, report


def save(which, parts, path: Path, joints=()):
    picture = Image.fromarray(film_view.painted(which, parts))
    pen = ImageDraw.Draw(picture)
    for line in joints:
        pen.line(line, fill=(0, 110, 60), width=3)
        for x, y in line:
            pen.ellipse((x - 4, y - 4, x + 4, y + 4), fill="white", outline=(0, 110, 60), width=2)
    picture.save(path)


def render(view, figure, parts, out: Path, name: str):
    film_view.open_scene(parts)
    scratch = out / f"{name}.exr"
    size = tuple(n // film_view.SMALLER for n in film_view.FRAME)
    lines = [
        [tuple(v / film_view.SMALLER for v in view.pixel(j)) for j in joints]
        for joints in figure.limbs.values()
    ]
    seen = film_view.which_parts(view.camera(), size, scratch)
    save(seen, parts, out / f"{name}.png")
    save(seen, parts, out / f"{name}-joints.png", lines)
    middle = np.mean([p.points.mean(0) for p in figure.parts], axis=0)
    from_side = "left" if figure.looks == "left" else "right"
    for toward, called in ((from_side, "side"), ("above", "above")):
        if toward == "above":
            # (The head is as wide as all of the rest.)
            film_view.leave_out({"head", "snout"})
        camera = film_view.flat_camera(Vector(middle), 110 * figure.unit, toward)
        flat = film_view.which_parts(camera, (540, 540), scratch)
        save(flat, parts, out / f"{name}-{called}.png")


def main() -> int:
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("poses", nargs="+", type=Path)
    asked.add_argument("--out", type=Path, required=True)
    asked.add_argument("--no-pictures", action="store_true")
    it = asked.parse_args()
    it.out.mkdir(parents=True, exist_ok=True)
    wrong = 0
    for path in it.poses:
        begun = time.time()
        pose, name = json.loads(path.read_text()), path.stem
        view, figure, parts, report = work_out(pose)
        (it.out / f"{name}.json").write_text(json.dumps(report, indent=1))
        if not it.no_pictures:
            render(view, figure, parts, it.out, name)
        bad = report["refused"] or report["through"] or report["apart"] or report["bared"]
        wrong += bool(bad)
        print(f"{'REFUSED' if bad else 'ok     '} {name} ({time.time() - begun:.0f} s)")
        for line in report["refused"] + report["notes"]:
            print(f"  {line}")
        for cross in report["through"]:
            print(
                f"  {cross['parts'][0]} and {cross['parts'][1]} pass through each other, {cross['deep']} rig units deep"
            )
        for root in report["bared"]:
            print(
                f"  {root['joint']} comes out of the torso: {root['deep']} rig units inside it, {root['short']} less than its own"
            )
        for gap in report["apart"]:
            print(
                f"  {gap['parts'][0]} does not touch {gap['parts'][1]}: {gap['apart']} rig units apart"
            )
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
