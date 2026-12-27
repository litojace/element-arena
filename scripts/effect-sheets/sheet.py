"""Lay the stills of effect-sheets out as labelled contact sheets (README.md).

  python3 scripts/effect-sheets/sheet.py <stills> <out.webp> <slot> \
      --labels labels.json [--cell 300] [--only id,id] [--times 0.2,0.8]

One row an effect, one column a moment. labels.json: {id: [title, note]}.
--zoom 1.8 cuts closer round the fighter (from the large stills, see README).
"""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
LABEL = 250
GAP = 6
HEAD = 34


def stills(folder: Path, slot: str) -> dict[str, dict[float, Path]]:
    found: dict[str, dict[float, Path]] = {}
    for path in sorted(folder.glob(f"{slot}__*.png")):
        _, item, at = path.stem.split("__")
        found.setdefault(item, {})[float(at)] = path
    return found


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=font) > width and line:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line]


def closer(still: Image.Image, zoom: float) -> Image.Image:
    """The middle of a still, round the fighter: feet near its lower edge."""
    w, h = still.width / zoom, still.height / zoom
    left, top = (still.width - w) / 2, min(still.height * 0.56 - h / 2, still.height - h)
    return still.crop((round(left), round(top), round(left + w), round(top + h)))


def moments(times: dict[float, Path], wanted: list[float] | None):
    if not wanted:
        return sorted(times)
    return [min(times, key=lambda t: abs(t - w)) for w in wanted]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("stills", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("slot")
    p.add_argument("--labels", type=Path)
    p.add_argument("--cell", type=int, default=300, help="a still's width")
    p.add_argument("--only", default="")
    p.add_argument("--times", default="", help="seconds, or a JSON {id: [s]}")
    p.add_argument("--zoom", type=float, default=1)
    a = p.parse_args()

    labels = json.loads(a.labels.read_text()) if a.labels else {}
    found = stills(a.stills, a.slot)
    ids = [i for i in a.only.split(",") if i] or list(found)
    missing = [i for i in ids if i not in found]
    if missing:
        raise SystemExit(f"no {a.slot} stills in {a.stills} for: {missing}")
    per_id = json.loads(Path(a.times).read_text()) if a.times.endswith(".json") else {}
    shared = (
        [float(t) for t in a.times.split(",")] if a.times and not per_id else None
    )

    rows = [(i, moments(found[i], per_id.get(i, shared))) for i in ids]
    first = Image.open(found[ids[0]][rows[0][1][0]])
    height = round(a.cell * first.height / first.width)
    columns = max(len(m) for _, m in rows)
    sheet = Image.new(
        "RGB",
        (LABEL + columns * (a.cell + GAP), HEAD + len(rows) * (height + GAP)),
        "#17191f",
    )
    draw = ImageDraw.Draw(sheet)
    big, small = ImageFont.truetype(FONT, 17), ImageFont.truetype(FONT, 12)
    draw.text((10, 8), a.slot.upper(), font=big, fill="#ffd65b")
    for r, (item, at) in enumerate(rows):
        y = HEAD + r * (height + GAP)
        title, note = labels.get(item, [item, ""])
        ty = y + 6
        for line in wrap(draw, title, big, LABEL - 18):
            draw.text((8, ty), line, font=big, fill="white")
            ty += 21
        for line in wrap(draw, note, small, LABEL - 18):
            draw.text((8, ty + 4), line, font=small, fill="#aeb6c6")
            ty += 15
        for c, t in enumerate(at):
            x = LABEL + c * (a.cell + GAP)
            still = closer(Image.open(found[item][t]).convert("RGB"), a.zoom)
            sheet.paste(still.resize((a.cell, height), Image.LANCZOS), (x, y))
            draw.text(
                (x + 5, y + 4), f"{t:.2f} s", font=small, fill="white",
                stroke_width=2, stroke_fill="black",
            )
    a.out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(a.out, quality=88)
    print(a.out, sheet.size)


if __name__ == "__main__":
    main()
