"""The two pages for people:

    python sheet.py <game-views folder> <turn_round at rest> <turn_round> <out folder>

`beside-the-game.jpg`: the solid beside the game's own drawings and laid over
them; `round.jpg`: every angle.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

INK, PAPER, SOFT = "#1f1a17", "#f3efe6", "#5f564e"
#: The game's drawing, the solid's angle, and what it is.
VIEWS = [
    ("left", "032", "The game's left view = the solid at 32°"),
    ("down", "090", "The game's front view = 90°"),
    ("up", "270", "The game's back view = 270° (from behind)"),
]
COLUMNS = ("The game's drawing", "The solid", "One laid over the other")
CELL, EDGE, TOP = 600, 30, 60


def text(pen, at, words: str, size: int, color=INK):
    pen.text(at, words, color, ImageFont.load_default(size))


def beside_the_game(game: Path, rest: Path) -> Image.Image:
    high = TOP + 90
    page = Image.new("RGB", (3 * CELL + 2 * EDGE, 60 + 3 * (CELL + 50)), PAPER)
    pen = ImageDraw.Draw(page)
    for column, words in enumerate(COLUMNS):
        text(pen, (EDGE + column * CELL + 8, 16), words, 28)
    for row, (view, angle, words) in enumerate(VIEWS):
        y = high - 90 + row * (CELL + 50)
        text(pen, (EDGE + 8, y + 6), words, 24, SOFT)
        drawn = Image.open(game / f"{view}.png").convert("RGB")
        solid = Image.open(rest / f"{angle}.png").convert("RGB")
        for column, one in enumerate((drawn, solid, Image.blend(drawn, solid, 0.5))):
            page.paste(one, (EDGE + column * CELL, y + 44))
    return page


def round_it(turned: Path) -> Image.Image:
    pictures = sorted(turned.glob("[0-9]*.png"))
    cell, rows = 480, -(-len(pictures) // 5)
    page = Image.new("RGB", (5 * cell + 2 * EDGE, TOP + rows * (cell + 40)), PAPER)
    pen = ImageDraw.Draw(page)
    text(pen, (EDGE, 14), "The solid turning, the box as the film sees it", 28)
    for n, path in enumerate(pictures):
        x, y = EDGE + n % 5 * cell, TOP + n // 5 * (cell + 40)
        game = {"032": " (the game's left view)", "148": " (the game's right view)"}
        text(pen, (x + 8, y + 4), f"{int(path.stem)}°{game.get(path.stem, '')}", 24)
        page.paste(Image.open(path).crop((60, 90, 540, 570)), (x, y + 36))
    return page


if __name__ == "__main__":
    if len(sys.argv) != 5:
        raise SystemExit(__doc__)
    game, rest, turned, out = map(Path, sys.argv[1:])
    beside_the_game(game, rest).save(out / "beside-the-game.jpg", quality=88)
    round_it(turned).save(out / "round.jpg", quality=88)
