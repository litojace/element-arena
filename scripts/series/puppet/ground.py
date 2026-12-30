"""What of a figure is on the floor, and where its shadow starts there:

    <venv>/bin/python scripts/series/puppet/ground.py <act.json> [...] --out <folder> [--worn]

For each frame an act `shows`: `<act>-<frame>.png`, large, with the floor's dark
line under what touches it, and `<act>.json`: every contact, every joint and the
outline, in rig units from the figure's own spot on the floor and in the film's
pixels. `--worn` lets its garment fall on it first (a few minutes): its outline is
told too. `--moving` makes a picture of every frame from the first it shows to
the last, and one step more. Ends with 1 if a pose is refused or a part that should touch does not.
"""

import argparse
import json
import sys
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Vector

sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parent / "cloth")]
import film_view
from checks import Solid
from drawing import pieces
from outline import simplified, traced
from PIL import Image, ImageDraw
from wear import Wearing, wear

#: Rig units over the floor: what is on it, where its shadow is darkest, and how
#: far it goes.
TOUCHES, DARKEST, FADES = 0.6, 1.0, 5.0
#: Between two looks up from the floor, in rig units.
STEP = 0.5
#: How much larger the picture is than the film, and the outline's own error, in
#: the film's pixels.
LARGER, OFF = 3, 0.7
CALLED = {
    "torso": "seat or belly",
    "tail": "tail",
    "leg": "knee",
    "foot": "foot",
    "forearm": "mitt",
}


class Ground:
    """One figure over the floor, and the light it keeps from it."""

    def __init__(self, figure):
        self.figure, self.view = figure, figure.view
        hips = figure.at((0, 0, figure.build["hip"][2]))
        #: Its spot: on the floor right under the middle of its hips.
        self.spot = Vector((hips.x, hips.y, 0))
        self.ahead = {"right": 1, "left": -1}[figure.looks]
        self.solids = {part.name: Solid(part) for part in figure.parts}

    def told(self, at: Vector) -> dict:
        """A place as the film's code can take it: so far ahead of its spot, nearer
        to us and up; and where that is in the picture."""
        off = (at - self.spot) / self.view.true
        return {
            "ahead": round(off.x * self.ahead, 1),
            "nearer": round(-off.y, 1),
            "up": round(off.z, 1),
            "pixel": [round(v, 1) for v in self.view.pixel(at)],
        }

    def unit(self) -> float:
        """How many of the film's pixels a rig unit is, as deep as its spot."""
        beside = self.spot + Vector((self.view.true, 0, 0))
        return self.view.pixel(beside)[0] - self.view.pixel(self.spot)[0]

    def side(self, name: str) -> str:
        if name[-1] not in "LR":
            return ""
        return "near " if (name[-1] == "L") == (self.ahead > 0) else "far "

    def kneels(self, side: str) -> bool:
        return "knee" in self.figure.pose["feet"][side]

    def gaps(self, name: str) -> dict[tuple[float, float], float]:
        """How far over the floor its underside is, over each spot under it."""
        solid, unit, out = self.solids[name], self.view.true, {}
        low, high = solid.low / unit, solid.high / unit
        for x in np.arange(np.floor(low[0]), high[0], STEP):
            for y in np.arange(np.floor(low[1]), high[1], STEP):
                under = Vector((float(x), float(y), low[2] - 1)) * unit
                hit = solid.tree.ray_cast(under, Vector((0, 0, 1)))[0]
                if hit is not None:
                    out[float(x), float(y)] = hit.z / unit
        return out

    def along(self, spots: np.ndarray) -> list[float]:
        """From where to where they go, ahead of its spot."""
        ahead = (spots[:, 0] - self.spot.x / self.view.true) * self.ahead
        return [round(float(ahead.min()), 1), round(float(ahead.max()), 1)]

    def contacts(self) -> list[dict]:
        found = []
        for name in self.solids:
            kind = CALLED.get(name.rstrip("LR"))
            if not kind or (kind == "knee" and not self.kneels(name[-1])):
                continue
            gaps = self.gaps(name)
            lowest = min(gaps.values())
            if lowest > TOUCHES:
                continue
            spots = np.array([at for at, up in gaps.items() if up <= max(lowest, 0) + TOUCHES])
            middle = (spots.min(0) + spots.max(0)) / 2
            at = Vector((float(middle[0]), float(middle[1]), 0)) * self.view.true
            dark = np.array([at for at, up in gaps.items() if up <= DARKEST])
            found.append(
                {
                    "part": self.side(name) + kind,
                    **self.told(at),
                    "over": round(lowest, 1),
                    "lies": self.along(spots),
                    "shadow": self.along(dark),
                }
            )
        return found

    def shadow(self) -> dict:
        """For each spot of the floor, how dark it is: 1 where something is on it."""
        dark = {}
        for name in self.solids:
            for at, up in self.gaps(name).items():
                share = float(np.clip((FADES - up) / (FADES - DARKEST), 0, 1)) ** 1.5
                dark[at] = max(dark.get(at, 0), share)
        return dark

    def joints(self) -> dict:
        return {
            self.side(name) + name[:-1]: [self.told(j) for j in joints]
            for name, joints in self.figure.limbs.items()
        }


def seen(ground: Ground, parts, scratch: Path, larger: int):
    """The film's picture so much larger, round the figure; and its corner."""
    x, y = ground.view.pixel(ground.spot + Vector((0, 0, 32)) * ground.view.true)
    wide, high = 560, 440
    view = film_view.FilmView.__new__(film_view.FilmView)
    view.__dict__ |= ground.view.__dict__
    middle = (x - film_view.FRAME[0] / 2, y - film_view.FRAME[1] / 2)
    view.x += middle[0] / view.zoom
    view.y += middle[1] / view.zoom
    view.zoom *= film_view.FRAME[0] / wide
    film_view.open_scene(parts)
    size = (wide * larger, high * larger)
    which = film_view.which_parts(view.camera(), size, scratch)
    return which, (x - wide / 2, y - high / 2)


def outlined(ground: Ground, which, corner, parts, wanted) -> list[list[float]]:
    """The line round some of its parts as the picture shows them, as spots at the
    figure's own depth: [ahead, up]."""
    numbers = [n for n, part in enumerate(parts, 1) if wanted(part.name)]
    line = simplified(traced(np.isin(which, numbers)), OFF * LARGER)
    (x0, y0), unit = ground.view.pixel(ground.spot), ground.unit()
    pixels = line / LARGER + np.array(corner)
    ahead = (pixels[:, 0] - x0) / unit * ground.ahead
    return np.stack([ahead, (y0 - pixels[:, 1]) / unit], 1).round(1).tolist()


ON_THE_HEAD = ("head", "snout", "ear")


def report(it: Wearing, frame: int, worn, out: Path, name: str) -> dict:
    figure = it.figure_in(frame)
    ground = Ground(figure)
    coat = pieces(it, worn) if worn else []
    parts = figure.parts + coat
    which, corner = seen(ground, parts, out / "scratch.exr", LARGER)
    picture = drawn(ground, which, corner, parts)
    picture.save(out / f"{name}-{frame}.png")
    found = {
        "frame": frame,
        "called": it.act.get("called", {}).get(str(frame), it.act["about"]),
        #: The film's pixels in a rig unit, at its own depth.
        "unit": round(ground.unit(), 3),
        "spot": ground.told(ground.spot)["pixel"],
        "refused": figure.refused,
        "contacts": ground.contacts(),
        "joints": ground.joints(),
        "neck": ground.told(figure.neck),
        "outline": {
            "all": outlined(ground, which, corner, parts, lambda _: True),
            "head": outlined(ground, which, corner, parts, lambda n: n.startswith(ON_THE_HEAD)),
            "tail": outlined(ground, which, corner, parts, lambda n: n == "tail"),
        },
    }
    if coat:
        names = {part.name for part in coat if not part.name.startswith(("sleeve", "cuff"))}
        found["outline"]["coat"] = outlined(ground, which, corner, parts, lambda n: n in names)
    missing = set(it.act.get("on_the_floor", {}).get(str(frame), [])) - {
        c["part"] for c in found["contacts"]
    }
    found["refused"] = found["refused"] + [
        f"{part} is not on the floor" for part in sorted(missing)
    ]
    return found


def drawn(ground: Ground, which, corner, parts) -> Image.Image:
    """The figure on a plain floor with its own shadow, and a dot at each contact."""
    flat = film_view.painted(which, parts, 3)
    floor = Image.new("RGB", flat.shape[1::-1], (196, 188, 206))
    pen, unit = ImageDraw.Draw(floor), ground.view.true
    spot = lambda at: tuple(
        (v - c) * LARGER for v, c in zip(ground.view.pixel(at), corner, strict=True)
    )
    for (x, y), dark in sorted(ground.shadow().items(), key=lambda it: it[1]):
        corners = [
            spot(Vector((x + a * STEP, y + b * STEP, 0)) * unit)
            for a, b in ((-0.6, -0.6), (0.6, -0.6), (0.6, 0.6), (-0.6, 0.6))
        ]
        pen.polygon(corners, fill=tuple(int(v * (1 - 0.7 * dark)) for v in (196, 188, 206)))
    picture = np.array(floor)
    picture[which > 0] = flat[which > 0]
    image = Image.fromarray(picture)
    pen = ImageDraw.Draw(image)
    y = spot(ground.spot)[1]
    pen.line((0, y, image.width, y), fill=(0, 130, 90), width=2)
    for it in ground.contacts():
        x, y = ((v - c) * LARGER for v, c in zip(it["pixel"], corner, strict=True))
        pen.ellipse(
            (x - 9, y - 9, x + 9, y + 9), fill=(255, 255, 255), outline=(200, 0, 60), width=4
        )
    return image


def all_of(act: dict) -> list[int]:
    """Every frame from the first it shows, over two of its steps."""
    if "steps" not in act:
        raise ValueError(f"moving: {act['about']!r} has no steps")
    first = act["shows"][0]
    return list(range(first, first + 2 * act["steps"]["lasts"]))


def main() -> int:
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("acts", nargs="+", type=Path)
    asked.add_argument("--out", type=Path, required=True)
    asked.add_argument("--worn", action="store_true", help="with the garment it wears")
    asked.add_argument("--moving", action="store_true", help="every frame, not only those it shows")
    given = asked.parse_args()
    given.out.mkdir(parents=True, exist_ok=True)
    wrong = 0
    for path in given.acts:
        act = json.loads(path.read_text())
        if given.moving:
            act["shows"] = all_of(act)
        it, worn = wear(act, act["shows"]) if given.worn else (Wearing(act), {})
        found = [report(it, k, worn.get(k), given.out, path.stem) for k in act["shows"]]
        about = {"about": act["about"], "place": act["place"], "camera": act["camera"]}
        text = json.dumps(about | {"frames": found}, separators=(",", ":"))
        (given.out / f"{path.stem}.json").write_text(text)
        for it_ in found:
            wrong += bool(it_["refused"])
            print(path.stem, it_["frame"], it_["refused"] or "ok")
            for c in it_["contacts"]:
                print("  ", c)
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
