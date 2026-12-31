"""Puts what spoon_lies.py made on one page: from the side with its numbers, and
each shot beside the film as it is now:

    <venv>/bin/python scripts/series/puppet/rest/spoon_sheet.py <page.jpg> <folder> [--film <shot> <frame.jpg> <what it is>]
"""

import argparse
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parents[1]))
from film_view import FRAME
from ground_sheet import INK, PAPER, RED, font

PANEL, HIGH, TITLE = 1040, 520, 40


def side(folder: Path, lies: dict, deep: str) -> Image.Image:
    picture = Image.open(folder / "side.png")
    page = Image.new("RGB", (PANEL * 2 + 10, TITLE + picture.height), PAPER)
    page.paste(picture, (0, TITLE))
    pen = ImageDraw.Draw(page)
    pen.text(
        (10, 8), "From the side, level: the two red points are all that touches", INK, font(24)
    )
    lines = [
        (f"The handle leans {lies['turned']}° to the table, its bowl end up.", RED),
        (
            f"It touches {abs(lies['end_touches_at'])} cm behind the grip and {lies['belly_touches_at']}",
            INK,
        ),
        (f"before it: {lies['apart']} cm apart.", INK),
        (f"Green dot: the middle of its weight, {lies['weight_at']} before", INK),
        ("the grip, between the two: so it lies still.", INK),
        (f"Under the neck there are {lies['under_the_neck']} cm of air.", INK),
        (f"The bowl is taken as {lies['deep']} cm deep.", INK),
        (deep, INK),
    ]
    for n, (text, color) in enumerate(lines):
        pen.text((picture.width + 24, TITLE + 20 + n * 44), text, color, font(20))
    return page


def panel(picture: Image.Image, title: str) -> Image.Image:
    page = Image.new("RGB", (PANEL, TITLE + HIGH), PAPER)
    ImageDraw.Draw(page).text((10, 8), title, INK, font(22))
    page.paste(picture.resize((PANEL, HIGH), Image.LANCZOS), (0, TITLE))
    return page


def of_the_film(path: Path, corner, seen) -> Image.Image:
    """The same piece of a frame, whatever size that is."""
    frame = Image.open(path).convert("RGB")
    share = frame.width / FRAME[0]
    x, y = corner
    return frame.crop([round(v * share) for v in (x, y, x + seen[0], y + seen[1])])


def main():
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("page", type=Path)
    asked.add_argument("folder", type=Path)
    asked.add_argument("--film", nargs=3, action="append", default=[])
    it = asked.parse_args()
    found = json.loads((it.folder / "spoon.json").read_text())
    films = {shot: (Path(frame), about) for shot, frame, about in it.film}
    others = ", ".join(f"{one['deep']} cm: {one['turned']}°" for one in found["if_the_bowl_is"])
    rows = [side(it.folder, found["lies"], f"({others})")]
    for shot in found["shots"]:
        row = Image.new("RGB", (PANEL * 2 + 10, TITLE + HIGH), PAPER)
        name = shot["shot"]
        if name in films:
            path, about = films[name]
            row.paste(panel(of_the_film(path, shot["corner"], shot["seen"]), about), (0, 0))
        title = f"Shot {name}, at rest on the {shot['on']}: {shot['handle_turned_in_picture']}° in the picture"
        row.paste(panel(Image.open(it.folder / f"{name}.png"), title), (PANEL + 10, 0))
        rows.append(row)
    page = Image.new("RGB", (rows[0].width, sum(row.height + 8 for row in rows)), (90, 80, 95))
    top = 0
    for row in rows:
        page.paste(row, (0, top))
        top += row.height + 8
    page.save(it.page, quality=88)


if __name__ == "__main__":
    main()
