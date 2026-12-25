"""Lays the court and Lobby pictures out side by side: before, A, B and the picks,
whichever were taken.

    python3 scripts/costumes-2-0/game/sheets.py <pictures folder> <out folder>
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

VERSIONS = {"today": "Before", "a": "Direction A", "b": "Direction B", "pick": "New"}
VIEWS = ["front", "side", "back"]
CHAMPIONS = ["voltkit", "tidefin", "glacelle"]
# Where the three stand in each court's screenshot, right of the player.
COURTS = {"lantern-yard": (873, 375, 1233, 515), "frostbite-lake": (873, 300, 1233, 440)}
SETTINGS = {
    "high": "High",
    "medium": "Medium",
    "low": "Low",
    "reduced-motion": "Reduce motion",
}
LOBBY_STAGE = (600, 160, 1060, 640)
PAPER, INK = "#efe6d1", "#16130f"
LABEL = 34
FONT = ImageFont.load_default(size=22)


def grid(rows, cell, columns):
    """A labeled grid of pictures, each row a list of (label, picture)."""
    width, height = cell
    sheet = Image.new(
        "RGB", (columns * (width + 8) + 8, len(rows) * (height + LABEL + 8)), PAPER
    )
    pen = ImageDraw.Draw(sheet)
    for r, row in enumerate(rows):
        for c, (label, picture) in enumerate(row):
            x, y = 8 + c * (width + 8), r * (height + LABEL + 8)
            pen.text((x, y + 5), label, fill=INK, font=FONT)
            sheet.paste(picture, (x, y + LABEL))
    return sheet


def taken(source):
    """The versions the folder holds pictures of, in order."""
    found = [v for v in VERSIONS.items() if any(source.glob(f"lobby-*-{v[0]}.png"))]
    if not found:
        raise SystemExit(f"sheets.py: no lobby-*.png pictures in {source}")
    return found


def court_sheet(source, court, setting, zoom, versions):
    box = COURTS[court]
    size = ((box[2] - box[0]) * zoom, (box[3] - box[1]) * zoom)
    rows = [
        [
            (
                f"{name}, {view} ({SETTINGS[setting]})",
                Image.open(source / f"{court}-{version}-{setting}-{view}.png")
                .convert("RGB")
                .crop(box)
                .resize(size, Image.NEAREST),
            )
            for view in VIEWS
        ]
        for version, name in versions
    ]
    return grid(rows, size, len(VIEWS))


def lobby_sheet(source, versions):
    size = (LOBBY_STAGE[2] - LOBBY_STAGE[0], LOBBY_STAGE[3] - LOBBY_STAGE[1])
    rows = [
        [
            (
                f"{champion.capitalize()}: {name}",
                Image.open(source / f"lobby-{champion}-{version}.png")
                .convert("RGB")
                .crop(LOBBY_STAGE),
            )
            for version, name in versions
        ]
        for champion in CHAMPIONS
    ]
    return grid(rows, size, len(versions))


def main(source, out):
    out.mkdir(parents=True, exist_ok=True)
    versions = taken(source)
    for court in COURTS:
        for setting in SETTINGS:
            court_sheet(source, court, setting, 2, versions).save(out / f"court-{court}-{setting}.png")
    lobby_sheet(source, versions).save(out / "lobby.png")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
