"""Puts what ground.py found on one page, every contact named with where it is:

    <venv>/bin/python scripts/series/puppet/ground_sheet.py <page.jpg> <report.json> [...] [--before <picture> <what it is>]

A report's pictures lie beside it.
"""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

#: Pixels across a panel, two in a row; a line of writing; what goes under it.
PANEL, WRITES, FOOT = 1000, 22, 250
INK, PAPER, RED = (30, 20, 35), (250, 248, 252), (190, 0, 60)


def font(size: int):
    return ImageFont.truetype("DejaVuSans.ttf", size)


def _panel(title: str, high: int) -> Image.Image:
    page = Image.new("RGB", (PANEL, WRITES * 2 + high + FOOT), PAPER)
    ImageDraw.Draw(page).text((10, 8), title, INK, font(22))
    return page


def shown(picture: Path, title: str, frame: dict | None = None) -> Image.Image:
    """A picture under its title and, of a frame that was worked out, its contacts
    from left to right: a number at each, and what the numbers are."""
    image = Image.open(picture).convert("RGB")
    share = PANEL / image.width
    image = image.resize((PANEL, round(image.height * share)), Image.LANCZOS)
    page, top = _panel(title, image.height), WRITES * 2
    page.paste(image, (0, top))
    if not frame:
        return page
    pen, below = ImageDraw.Draw(page), top + image.height + 8
    # (Their spot is in the middle of ground.py's pictures.)
    unit = PANEL / frame["wide"]
    contacts = sorted(frame["contacts"], key=lambda it: it["pixel"][0])
    for n, it in enumerate(contacts, 1):
        x = PANEL / 2 + (it["pixel"][0] - frame["spot"][0]) * unit
        y = below - 8 - image.height * (1 / 2) + it["up"]
        y += (it["pixel"][1] - frame["spot"][1]) * unit + 32 * frame["unit"] * unit
        low = y + 30 + (n % 2) * 26
        pen.line((x, y + 6, x, low), fill=RED, width=2)
        pen.text((x, low), str(n), RED, font(22), anchor="mt")
        column, row = divmod(n - 1, 4)
        a, b = it["shadow"]
        text = f"{n} {it['part']}: ahead {it['ahead']:+.1f}, nearer {it['nearer']:+.1f}"
        more = f"px {it['pixel'][0]:.0f}, {it['pixel'][1]:.0f} · shadow {a:+.1f} to {b:+.1f}"
        at = (10 + column * PANEL // 2, below + row * 58)
        pen.text(at, text, INK, font(20))
        pen.text((at[0] + 18, at[1] + 25), more, RED, font(18))
    return page


def main():
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("page", type=Path)
    asked.add_argument("reports", nargs="+", type=Path)
    asked.add_argument("--before", nargs=2, action="append", default=[])
    it = asked.parse_args()
    panels = [shown(Path(picture), title) for picture, title in it.before]
    for path in it.reports:
        report = json.loads(path.read_text())
        for frame in report["frames"]:
            title = f"{frame['called']}"
            panels.append(shown(path.parent / f"{path.stem}-{frame['frame']}.png", title, frame))
    rows, high = -(-len(panels) // 2), max(panel.height for panel in panels)
    page = Image.new("RGB", (PANEL * 2 + 10, rows * high), PAPER)
    for k, panel in enumerate(panels):
        page.paste(panel, (k % 2 * (PANEL + 10), k // 2 * high))
    page.save(it.page, quality=88)


if __name__ == "__main__":
    main()
