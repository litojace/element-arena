"""One sheet a skin for the owner: today's drawing above the new one at stages
I to III, and below them both on a court and in the Lobby at stage III.

    python3 scripts/mythicals-2-0/owner_sheet.py <drawn.png> <game pictures> <skin> <title> <court> <out.png>

<drawn.png> comes from sheet.ts, <game pictures> from scripts/costumes-2-0/game.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parents[1] / "costumes-2-0" / "game"))
from sheets import COURTS, INK, LOBBY_STAGE, PAPER, ROOM, VERSIONS  # noqa: E402

# The order the court pictures stand the group's skins in (looks.ts, GROUPS).
ORDER = ["voltkit-stormcrown", "cindrake-sunforged", "voltkit-goldmend", "mystowl-goldmend"]
# Where the first of them stands in its room, and how far apart they stand.
FIRST, APART = 82, 107
COURT_NAMES = {"lantern-yard": "dark court", "frostbite-lake": "light court"}
VIEWS = {"front": "front", "side": "side"}
HEIGHT, GAP, LABEL, TITLE = 480, 10, 30, 56


def court_crop(source, court, version, view, skin):
    left, top = COURTS[court]
    x = left + FIRST + APART * ORDER.index(skin) - ROOM[0] // 2
    picture = Image.open(source / f"{court}-{version}-high-{view}.png").convert("RGB")
    crop = picture.crop((x, top, x + ROOM[0], top + ROOM[1]))
    return crop.resize((HEIGHT * ROOM[0] // ROOM[1], HEIGHT), Image.LANCZOS)


def in_game(source, court, skin):
    """The labeled pictures under the drawings, left to right."""
    where = COURT_NAMES[court]
    shown = [
        (f"{'Today' if v == 'today' else 'New'}, {where}, {name}", court_crop(source, court, v, view, skin))
        for v in VERSIONS
        for view, name in VIEWS.items()
    ]
    for version in VERSIONS:
        lobby = Image.open(source / f"lobby-{skin}-{version}.png").convert("RGB")
        label = "Today" if version == "today" else "New"
        shown.append((f"{label}, Lobby", lobby.crop(LOBBY_STAGE)))
    return shown


def main(drawn, source, skin, title, court, out):
    drawing = Image.open(drawn).convert("RGB")
    game = in_game(Path(source), court, skin)
    width = max(drawing.width, sum(p.width + GAP for _, p in game) + GAP)
    sheet = Image.new("RGB", (width, TITLE + drawing.height + LABEL + HEIGHT + GAP), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GAP, 10), title, fill=INK, font=ImageFont.load_default(size=32))
    sheet.paste(drawing, (0, TITLE))
    x, y = GAP, TITLE + drawing.height
    for label, picture in game:
        pen.text((x, y + 4), label, fill=INK, font=ImageFont.load_default(size=18))
        sheet.paste(picture, (x, y + LABEL))
        x += picture.width + GAP
    sheet.save(out)


if __name__ == "__main__":
    main(*sys.argv[1:7])
