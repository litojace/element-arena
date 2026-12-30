"""Lays pictures out in rows, each with its label under it."""

import numpy as np
from PIL import Image, ImageDraw, ImageFont

LABEL, GAP = 0.055, 6
PAPER, INK = (250, 246, 236), (34, 22, 16)


def laid_out(cells: list[tuple[str, np.ndarray]], in_a_row: int, side: int) -> Image.Image:
    foot = round(side * LABEL)
    rows = -(-len(cells) // in_a_row)
    sheet = Image.new(
        "RGB", ((side + GAP) * in_a_row - GAP, (side + foot + GAP) * rows - GAP), PAPER
    )
    pen, font = ImageDraw.Draw(sheet), ImageFont.load_default(size=round(foot * 0.62))
    for k, (label, picture) in enumerate(cells):
        x, y = k % in_a_row * (side + GAP), k // in_a_row * (side + foot + GAP)
        sheet.paste(Image.fromarray(picture).resize((side, side), Image.LANCZOS), (x, y))
        pen.text((x + side / 2, y + side + foot / 2), label, fill=INK, font=font, anchor="mm")
    return sheet
