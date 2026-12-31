"""Lay stills of one slot side by side, a column a folder (README.md, "Auras").

  python3 scripts/effect-sheets/compare.py <out.webp> --slot aura --at 0.80 \
      --part "Before=/tmp/old" --part "After=/tmp/new" [--labels labels.json]
      [--only id,id] [--cell 340] [--pairs 2]

One row an effect, `--pairs` effects across. `--at` is the moment in the
still's name; for a page's shots it is the page's size (844x390).
"""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GAP = 6
HEAD = 30
NAME = 26


def main():
    p = argparse.ArgumentParser()
    p.add_argument("out", type=Path)
    p.add_argument("--slot", default="aura")
    p.add_argument("--at", default="0.80")
    p.add_argument("--part", action="append", required=True)
    p.add_argument("--labels", type=Path)
    p.add_argument("--only", default="")
    p.add_argument("--cell", type=int, default=340)
    p.add_argument("--pairs", type=int, default=2)
    a = p.parse_args()

    parts = [part.split("=", 1) for part in a.part]
    labels = json.loads(a.labels.read_text()) if a.labels else {}
    name = lambda item: f"{a.slot}__{item}__{a.at}.png"
    ids = [i for i in a.only.split(",") if i] or sorted(
        f.name.split("__")[1] for f in Path(parts[0][1]).glob(name("*"))
    )
    missing = [str(Path(d) / name(i)) for i in ids for _, d in parts
               if not (Path(d) / name(i)).exists()]
    if missing or not ids:
        raise SystemExit(f"no stills: {missing or parts[0][1]}")

    first = Image.open(Path(parts[0][1]) / name(ids[0]))
    high = round(a.cell * first.height / first.width)
    wide = len(parts) * (a.cell + GAP) + GAP * 2
    rows = -(-len(ids) // a.pairs)
    sheet = Image.new("RGB", (a.pairs * wide, HEAD + rows * (high + NAME + GAP)), "#17191f")
    draw = ImageDraw.Draw(sheet)
    font, small = ImageFont.truetype(FONT, 16), ImageFont.truetype(FONT, 13)
    for n in range(a.pairs):
        for c, (title, _) in enumerate(parts):
            draw.text((n * wide + c * (a.cell + GAP) + 8, 6), title, font=font, fill="#ffd65b")
    for i, item in enumerate(ids):
        x, y = (i % a.pairs) * wide, HEAD + (i // a.pairs) * (high + NAME + GAP)
        title, note = labels.get(item, [item, ""])
        draw.text((x + 8, y + 4), title, font=font, fill="white")
        # Its rarity, and its price or where it is earned.
        tier = " · ".join(note.split(" · ")[1:3]).split(":")[0]
        draw.text((x + 18 + draw.textlength(title, font=font), y + 7), tier, font=small, fill="#aeb6c6")
        for c, (_, folder) in enumerate(parts):
            still = Image.open(Path(folder) / name(item)).convert("RGB")
            sheet.paste(still.resize((a.cell, high), Image.LANCZOS), (x + c * (a.cell + GAP), y + NAME))
    a.out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(a.out, quality=90)
    print(a.out, sheet.size)


if __name__ == "__main__":
    main()
