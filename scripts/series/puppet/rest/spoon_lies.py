"""Episode 2's wooden spoon at rest, by its own weight, as four shots see it:

    <venv>/bin/python scripts/series/puppet/rest/spoon_lies.py --out <folder>

For each shot of spoon.json `<shot>.png`, a piece of its picture made larger with
the shadow where the spoon is on or near what it lies on; `side.png`, level from
the camera's side, its two touching points marked; and `spoon.json`: the turn, the
touching points, its outline and its shadow, in cm and in the film's pixels.
"""

import argparse
import json
import sys
from math import atan2, cos, degrees, radians, sin
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter

sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1])]
import film_view
from at_rest import Rest, lies
from checks import Solid
from ground import darkness, undersides
from kitchen_lens import KitchenLens
from outline import simplified, traced
from shapes import Part, block
from spoon_form import SPOON, form
from spoon_solid import solid, weighed

MARBLE, EDGE, FLOOR = (0.97, 0.94, 0.90), (0.88, 0.76, 0.62), (0.95, 0.90, 0.86)
#: The film's pixels in a picture, and how many times larger it is made; how much
#: larger the outline is taken, and how far it may be off in the film's pixels.
SEEN, LARGER, FINER, OFF = (520, 260), 2, 8, 0.3
#: Of the shadow: cm between two looks up, how soft it is, and how dark at most.
LOOKS, SOFT, DARKEST = 0.2, 0.5, 0.62
#: Of the picture from the side: pixels in a cm, and cm across and up.
SIDE, SIDE_SEES = 24, (60, 19)
GREEN, RED = (0, 120, 80), (200, 0, 60)


class Spoon:
    """With its bowl as deep as it is, or as asked, and how it lies then."""

    def __init__(self, deep: float | None = None):
        self.rows = form(deep)
        self.deep, self.parts = float(self.rows["under"].max()), solid(self.rows)
        self.points = np.concatenate([part.points for part in self.parts])
        self.much, self.weight = weighed(self.rows)
        self.rest = self.rolled(0)

    def rolled(self, by: float) -> Rest:
        """How it would lie if it were held rolled about its handle, in degrees."""
        up = np.array((0, sin(radians(by)), cos(radians(by))))
        side = np.stack([self.points[:, 0], self.points @ up], 1)
        return lies(side, (self.weight[0], self.weight @ up))

    def lying(self, bowl: str, middle) -> list[Part]:
        """On what is at `middle`'s height, its own middle over that place, its
        bowl to the picture's left or right."""
        ahead = {"left": -1, "right": 1}[bowl]
        way = radians(self.rest.turned)
        along = Vector((ahead * cos(way), 0, sin(way)))
        up = Vector((-ahead * sin(way), 0, cos(way)))
        ways = np.array([along, up.cross(along), up])
        lift = self.rest.up((0, 0)) * Vector((0, 0, 1))
        at = Vector(middle) + lift - ahead * SPOON["middle"] * cos(way) * Vector((1, 0, 0))
        return [
            Part(p.name, p.whose, p.color, p.points @ ways + np.array(at), p.faces)
            for p in self.parts
        ]


def table() -> list[Part]:
    """Its marble and the wood of its edge, as bench.top and bench.front."""
    it = SPOON["table"]
    low = KitchenLens.world(it["ends"], it["front"], it["top"] - it["slab"])
    high = KitchenLens.world(-370, it["back"], it["top"])
    top = block((*low[:2], high.z - 0.02), high)
    return [
        Part("top", "thing", MARBLE, *top),
        Part("edge", "thing", EDGE, *block(low, (*high[:2], high.z - 0.02))),
    ]


def floor() -> list[Part]:
    low, high = KitchenLens.world(700, 700, -4), KitchenLens.world(-540, -160, 0)
    return [Part("top", "thing", FLOOR, *block(low, high))]


class Shadow:
    """What the spoon keeps from the flat thing right under it: a picture from
    above, LOOKS cm to a pixel, 0 to 1."""

    def __init__(self, parts: list[Part], level: float):
        rig = 100 / SPOON["champion"]
        found: dict[tuple[float, float], float] = {}
        for part in parts:
            moved = Part(part.name, part.whose, part.color, part.points - (0, 0, level), part.faces)
            for at, up in undersides(Solid(moved), 1, LOOKS).items():
                spot = tuple(round(v / LOOKS) for v in at)
                found[spot] = max(found.get(spot, 0), darkness(up / rig))
        spots, room = np.array(list(found)), round(3 / LOOKS)
        self.low = spots.min(0) - room
        dark = np.zeros(spots.max(0) + room - self.low + 1)
        dark[tuple((spots - self.low).T)] = list(found.values())
        soft = Image.fromarray((dark * 255).astype(np.uint8))
        self.dark = np.array(soft.filter(ImageFilter.GaussianBlur(SOFT / LOOKS))) / 255

    def at(self, x: float, y: float) -> float:
        i, j = round(x / LOOKS) - self.low[0], round(y / LOOKS) - self.low[1]
        inside = 0 <= i < self.dark.shape[0] and 0 <= j < self.dark.shape[1]
        return float(self.dark[i, j]) if inside else 0.0


def _shaded(picture: np.ndarray, which, parts, shadow: Shadow, place_of):
    """The picture with the shadow wherever it shows what the spoon lies on."""
    top = next(n for n, part in enumerate(parts, 1) if part.name == "top")
    out = picture.astype(float)
    for y, x in np.argwhere(which == top):
        at = place_of(x + 0.5, y + 0.5)
        if dark := shadow.at(at.x, at.y):
            out[y, x] *= 1 - DARKEST * dark
    return out.astype(np.uint8)


def in_shot(spoon: Spoon, shot: dict, out: Path) -> dict:
    lens, level = KitchenLens(shot["lens"]), SPOON["table"]["top"] if shot["on"] == "table" else 0
    middle = lens.world(shot["x"], shot["y"], level)
    lying = spoon.lying(shot["bowl"], middle)
    parts = lying + (table() if shot["on"] == "table" else floor())
    x, y = lens.pixel(middle)
    corner = [round(x - SEEN[0] / 2), round(y - SEEN[1] / 2)]
    film_view.open_scene(parts)
    size = tuple(n * LARGER * 2 for n in SEEN)
    which = film_view.which_parts(lens.camera(corner, LARGER * 2, size), size, out / "scratch.exr")
    shadow = Shadow(lying, level)
    place = lambda px, py: lens.on_level(
        [v / LARGER / 2 + c for v, c in zip((px, py), corner, strict=True)], level
    )
    flat = _shaded(film_view.painted(which, parts, 3), which, parts, shadow, place)
    image = Image.fromarray(flat).resize([n * LARGER for n in SEEN], Image.LANCZOS)
    image.save(out / f"{shot['shot']}.png")
    return {
        **{k: shot[k] for k in ("shot", "second", "on", "x", "y", "bowl")},
        "corner": corner,
        "seen": SEEN,
        **_told(spoon, shot, lens, middle, lying, out),
    }


def _told(spoon: Spoon, shot, lens: KitchenLens, middle, lying, out: Path) -> dict:
    """Where the film's picture has it: its touching points, its handle's turn,
    and the line round it from its middle on what it lies on, in cm."""
    ahead = {"left": -1, "right": 1}[shot["bowl"]]
    from_middle = lambda at: ahead * (spoon.rest.along(at) - spoon.rest.along((SPOON["middle"], 0)))
    seen = lambda at: lens.pixel(middle + Vector((from_middle(at), 0, spoon.rest.up(at))))
    grip, neck = seen((0, 0)), seen((SPOON["neck"], 0))
    x, y = lens.pixel(middle)
    unit = lens.focal / (middle.y - lens.at.y)
    corner, size = (x - 30 * unit, y - 12 * unit), [round(n * unit * FINER) for n in (60, 24)]
    film_view.open_scene(lying)
    which = film_view.which_parts(lens.camera(corner, FINER, size), size, out / "scratch.exr")
    rounds = {}
    for name, wanted in (("all", which > 0), ("hollow", which == _number(lying, "hollow"))):
        line = simplified(traced(wanted), OFF * FINER) / FINER + corner
        rounds[name] = ((line - (x, y)) / unit * (1, -1)).round(1).tolist()
    return {
        "pixels_in_a_cm": round(unit, 2),
        "middle": [round(x, 1), round(y, 1)],
        "touches": [[round(v, 1) for v in seen(at)] for at in spoon.rest.touches],
        "handle_turned_in_picture": round(
            abs(degrees(atan2(neck[1] - grip[1], abs(neck[0] - grip[0])))), 1
        ),
        "outline": rounds,
    }


def _number(parts, name: str) -> int:
    return next(n for n, part in enumerate(parts, 1) if part.name == name)


def from_the_side(spoon: Spoon, out: Path):
    """Level, its bowl to the left as on the table, with what is measured."""
    lying = spoon.lying("left", (0, 0, 0))
    film_view.open_scene(lying)
    wide, high = (n * SIDE for n in SIDE_SEES)
    under = 6
    looks_at = Vector((0, 0, SIDE_SEES[1] / 2 - under))
    camera = film_view.flat_camera(looks_at, SIDE_SEES[0], "front")
    which = film_view.which_parts(camera, (wide, high), out / "scratch.exr")
    image = Image.fromarray(film_view.painted(which, lying, 3))
    pen = ImageDraw.Draw(image)
    spot = lambda x, z: (wide / 2 + x * SIDE, high - (z + under) * SIDE)
    pen.rectangle((*spot(-99, 0), wide, high), fill=tuple(int(v * 255) for v in MARBLE))
    pen.line((spot(-99, 0), spot(99, 0)), fill=(60, 40, 40), width=3)
    place = lambda at: (
        spoon.rest.along((SPOON["middle"], 0)) - spoon.rest.along(at),
        spoon.rest.up(at),
    )
    first, last = place((-9, 0)), place((44, 0))
    pen.line((spot(*first), spot(*last)), fill=GREEN, width=3)
    pen.line((spot(*first), spot(last[0], first[1])), fill=(120, 110, 125), width=2)
    for at in spoon.rest.touches:
        x, y = spot(*place(at))
        pen.line((x, y, x, y + 50), fill=RED, width=3)
        pen.ellipse((x - 9, y - 9, x + 9, y + 9), fill="white", outline=RED, width=4)
    x, y = spot(*place((spoon.weight[0], spoon.weight[2])))
    pen.line((x, y, x, spot(0, 0)[1]), fill=GREEN, width=2)
    pen.ellipse((x - 7, y - 7, x + 7, y + 7), fill=GREEN)
    image.save(out / "side.png")


def measured(spoon: Spoon) -> dict:
    """In cm and degrees; along is from its grip to its bowl."""
    rest = spoon.rest
    end, belly = rest.touches
    rounded = lambda v: round(float(v), 1)
    return {
        "deep": rounded(spoon.deep),
        "turned": rounded(rest.turned),
        "end_touches_at": rounded(end[0]),
        "belly_touches_at": rounded(belly[0]),
        "apart": rounded(rest.apart),
        "weight_at": rounded(spoon.weight[0]),
        "weight_on_belly": round(rest.weight / rest.apart, 2),
        "under_the_neck": rounded(
            rest.up(
                (SPOON["neck"], -np.interp(SPOON["neck"], spoon.rows["at"], spoon.rows["under"]))
            )
        ),
        "highest": rounded(rest.up((SPOON["tip"], 0))),
    }


def main():
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("--out", type=Path, required=True)
    out = asked.parse_args().out
    out.mkdir(parents=True, exist_ok=True)
    spoon = Spoon()
    from_the_side(spoon, out)
    found = {
        "about": SPOON["about"],
        "lies": measured(spoon),
        "if_the_bowl_is": [measured(Spoon(deep)) for deep in SPOON["tried"]],
        "shots": [in_shot(spoon, shot, out) for shot in SPOON["shots"]],
    }
    (out / "spoon.json").write_text(json.dumps(found, separators=(",", ":")))
    print(json.dumps({k: found[k] for k in ("lies", "if_the_bowl_is")}, indent=1))
    for shot in found["shots"]:
        print({k: v for k, v in shot.items() if k != "outline"})


if __name__ == "__main__":
    main()
