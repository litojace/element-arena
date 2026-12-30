"""Puts rules.json on one page, each rule under a drawing of the act that shows it:

<venv>/bin/python scripts/series/puppet/cloth/rules.py <folder of play.py's pictures> <page.png>
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from play import PANEL
from sheet import GAP, INK, LABEL, PAPER

RULES = json.loads((Path(__file__).parent / "rules.json").read_text())
#: In a row, and pixels: a drawing, the room for a rule's words, the page's edge.
ACROSS, SIDE, WORDS, EDGE = 3, 520, 178, 36
TITLE, SAY, MORE = 44, 27, 20


def drawing(pictures: Path, act: str, panel: int) -> Image.Image:
    sheet = Image.open(pictures / f"{act}.png").convert("RGB")
    across = (sheet.width + GAP) // (PANEL + GAP)
    x = panel % across * (PANEL + GAP)
    y = panel // across * (PANEL + round(PANEL * LABEL) + GAP)
    if x >= sheet.width or y >= sheet.height:
        raise ValueError(f"rules: {act} has no panel {panel}")
    return sheet.crop((x, y, x + PANEL, y + PANEL)).resize((SIDE, SIDE), Image.LANCZOS)


def written(pen, at, text: str, size: int, width: int) -> int:
    """Wrapped words; returns where the next line would be."""
    font = ImageFont.load_default(size=size)
    (x, y), line = at, ""
    for word in [*text.split(), None]:
        longer = f"{line} {word}".strip()
        if word is not None and font.getlength(longer) <= width:
            line = longer
            continue
        pen.text((x, y), line, fill=INK, font=font)
        y, line = y + round(size * 1.32), word
    return y


def page(pictures: Path) -> Image.Image:
    rows = -(-len(RULES["rules"]) // ACROSS)
    wide = EDGE * 2 + ACROSS * SIDE + (ACROSS - 1) * EDGE
    top, foot = 170, 110
    out = Image.new("RGB", (wide, top + rows * (SIDE + WORDS) + foot), PAPER)
    pen = ImageDraw.Draw(out)
    y = written(pen, (EDGE, EDGE - 6), RULES["title"], TITLE, wide)
    written(pen, (EDGE, y), RULES["about"], MORE, wide - 2 * EDGE)
    for k, rule in enumerate(RULES["rules"]):
        x, y = EDGE + k % ACROSS * (SIDE + EDGE), top + k // ACROSS * (SIDE + WORDS)
        out.paste(drawing(pictures, rule["act"], rule["panel"]), (x, y))
        y = written(pen, (x, y + SIDE + 10), f"{k + 1}. {rule['say']}", SAY, SIDE)
        written(pen, (x, y + 2), rule["more"], MORE, SIDE)
    written(pen, (EDGE, out.height - foot + 14), RULES["over"], SAY - 3, wide - 2 * EDGE)
    return out


if __name__ == "__main__":
    page(Path(sys.argv[1])).save(sys.argv[2])
