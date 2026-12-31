"""Turns a champion's solid round and tells where all of it is:

    <venv>/bin/python scripts/series/puppet/turn/turn_round.py voltkit --out <folder>
        [--angles 0 15 …] [--box <box-seen.mts's file>] [--arms balances] [--drawn-tail]

One picture an angle (`<angle>.png`, 600 by 600, 2.5 pixels an art unit, the
middle between its feet at 300, 550), and the table, `turn.json` and `turn.md`:
each place at each angle, from where to where each part is seen, how much of it,
and what hides it.
0 looks to the picture's left, 90 at us, 180 to its right.
"""

import argparse
import json
import sys
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from form import Form, color_of
from seen import Seen, picture, turned, turned_parts
from shapes import Part
from told import as_text

#: Every 15 degrees, and the two that the game draws as its left and its right view.
ANGLES = sorted([*range(0, 181, 15), 32, 148])
WOOD, LID, LABEL = "#b57c47", "#cf9c62", "#f2e3c0"


def box_parts(sides: list[dict]):
    """The film's box, its sides where the film draws them."""
    parts, places, one = [], {}, {}
    for side in sides:
        corners = np.array(side["corners"])
        name = f"box {side['name']}"
        color = LABEL if name == "box body front" else LID if " lid " in name else WOOD
        parts.append(Part(name, "box", color_of(color), corners, [(0, 1, 2, 3)]))
        one[name] = name
        if name == "box lid top":
            # (By where they are on the box as its front is read.)
            for called, spot in zip(("backL", "backR", "frontR", "frontL"), corners, strict=True):
                places[f"box top {called}"] = spot
    return parts, places, one


def tail_at(form: dict, angle: float) -> float:
    """How far round its body its tail is at that angle: in the room it trails."""
    trails = np.array(form["tail"]["trails"], float).T
    return float(np.interp(angle, *trails)) - (angle - 90)


def looked_at(who: str, angle: float, arms: str, box=None, drawn_tail=False, scratch=Path(".")):
    """The picture at that angle and what is told of it."""
    tail = None if drawn_tail else tail_at(Form(who).is_, angle)
    form = Form(who, arms, tail)
    parts = turned_parts(form.parts, angle)
    places = {name: turned(at, angle) for name, at in form.places.items()}
    one = dict(form.one)
    if box:
        more, its, its_one = box_parts(box)
        parts, places, one = parts + more, places | its, one | its_one
    seen = Seen(parts, scratch / "seen.exr", form.lies_on)
    told = {
        "places": {
            name: {"x": round(float(x), 1), "up": round(float(z), 1), "off": round(float(y), 1)}
            for name, (x, y, z) in places.items()
        },
        "parts": {part.name: seen.told(part.name) for part in parts},
    }
    return picture(seen.which, parts, one), told


def main() -> int:
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("who")
    asked.add_argument("--out", type=Path, required=True)
    asked.add_argument("--angles", type=float, nargs="+", default=ANGLES)
    asked.add_argument("--box", type=Path)
    asked.add_argument("--arms", default="balances")
    asked.add_argument("--drawn-tail", action="store_true")
    it = asked.parse_args()
    it.out.mkdir(parents=True, exist_ok=True)
    boxes = json.loads(it.box.read_text())["boxes"] if it.box else {}
    table = {}
    for angle in it.angles:
        name = f"{angle:03.0f}"
        box = boxes.get(f"{angle:g}")
        if it.box and box is None:
            raise ValueError(f"{it.box}: no box at {angle:g} degrees, only at {', '.join(boxes)}")
        drawn, table[name] = looked_at(it.who, angle, it.arms, box, it.drawn_tail, it.out)
        Image.fromarray(drawn).save(it.out / f"{name}.png")
        print(f"{name}: {len(table[name]['parts'])} parts")
    (it.out / "turn.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
    (it.out / "turn.md").write_text(as_text(it.who, table))
    return 0


if __name__ == "__main__":
    sys.exit(main())
