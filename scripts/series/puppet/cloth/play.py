"""Plays an act in a garment and draws it:

    <venv>/bin/python scripts/series/puppet/cloth/play.py <act.json> [...] --out <folder>

For each act: `<name>.png`, line drawings of the frames it `shows`, and
`<name>.json`: which piece lies over which in the film's camera, and how late
the hem follows. README.md says how to write an act.
"""

import argparse
import json
import sys
import time
from pathlib import Path

sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1])]
import film_view
import hem
import numpy as np
from body import FACES
from drawing import Seen, drawn
from mathutils import Vector
from PIL import Image, ImageDraw
from sheet import laid_out
from steps import stepped
from wear import Wearing, Worn, wear

#: Pixels across a drawing, and across a panel of the sheet.
SIZE, PANEL = 1400, 700
#: Rig units across a picture of the garment alone.
NEAR = 56
#: Where a level camera stands, as the way a figure would face to look into it.
STANDS = {"front": 0, "right": 90, "back": 180, "left": 270}
SAID = {0: "from in front", 90: "its right", 180: "from behind", 270: "its left"}


def views(it: Wearing, worn: Worn) -> dict[str, Seen]:
    """The film's camera first; then the garment near by, from the other sides."""
    unit = it.view.true
    around = {
        "the film's camera": Seen(
            it.view.camera, (SIZE, SIZE), it.view.zoom * unit * SIZE / film_view.FRAME[0]
        )
    }
    middle = Vector(worn.coat.mean(0))
    faces = FACES.get(worn.figure.looks, worn.figure.looks)
    for toward in it.act.get("from", ["right", "left", "back"]):
        label = SAID.get(round(STANDS[toward] - faces) % 360, toward)
        around[label] = Seen(
            lambda toward=toward: film_view.flat_camera(middle, NEAR * unit, toward),
            (SIZE, SIZE),
            SIZE / NEAR,
        )
    return around


def with_stiff_hem(it: Wearing, played, frame: int, picture):
    """Dots where the hem would be, had it kept its first shape."""
    image = Image.fromarray(picture)
    pen, share = ImageDraw.Draw(image), SIZE / film_view.FRAME[0]
    top = (film_view.FRAME[1] - film_view.FRAME[0]) / 2
    for point in hem.stiff(it, played, frame)[::2]:
        x, y = it.view.pixel(Vector(point))
        x, y = x * share, (y - top) * share
        pen.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(20, 60, 190))
    return np.array(image)


def played(path: Path, out: Path):
    act = stepped(json.loads(path.read_text()))
    it, frames = wear(act, list(range(act["keys"][-1]["at"] + act.get("then", 0) + 1)))
    cells, over = [], {}
    moves = len(act["shows"]) > 1
    for frame in act["shows"]:
        seen = views(it, frames[frame])
        if moves:
            seen = dict([next(iter(seen.items()))])
        pictures, over[frame] = drawn(it, frames[frame], seen, 3)
        for label, picture in pictures.items():
            if moves:
                label = f"{frame / 30:.2f} s (picture {frame})"
                picture = with_stiff_hem(it, frames, frame, picture)
            cells.append((label, picture))
    laid_out(cells, 4 if moves else 2, PANEL).save(out / f"{path.stem}.png")
    report = {"about": act["about"], "over": over}
    if moves:
        report["hem"] = hem.lags(it, frames)
    (out / f"{path.stem}.json").write_text(json.dumps(report, indent=1))


def main():
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("acts", nargs="+", type=Path)
    asked.add_argument("--out", type=Path, required=True)
    it = asked.parse_args()
    it.out.mkdir(parents=True, exist_ok=True)
    for path in it.acts:
        begun = time.time()
        played(path, it.out)
        print(f"{path.stem} ({time.time() - begun:.0f} s)")


if __name__ == "__main__":
    main()
