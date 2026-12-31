#!/usr/bin/env python3
"""The drawings of Cinder Snap side by side (README.md).
  compare.py still <out> <first> <last> <step> <x,y,w,h|-> <scale> <folder>...
  compare.py clip <out.mp4> <pictures a second> <folder>..."""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

GAP, BAR = 8, 34
NAMES = {"today": "Today", "a": "A · flame claw", "a2": "A1 · bold", "c": "A2 · lighter", "b": "B · flame bite"}
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)


def name(folder):
    """The drawing a folder shows: <fight>-<drawing>-<level>, close-<drawing>-…"""
    part = next(p for p in Path(folder).name.split("-") if p in NAMES)
    return NAMES[part]


def row(pictures, names):
    """One moment, a drawing a column, its name over it."""
    w, h = pictures[0].size
    out = Image.new("RGB", ((w + GAP) * len(pictures) - GAP, h + (BAR if names else 0)), "#15131c")
    for i, (p, n) in enumerate(zip(pictures, names or pictures)):
        if names:
            ImageDraw.Draw(out).text(((w + GAP) * i + 8, 6), n, "#fff3d6", FONT)
        out.paste(p, ((w + GAP) * i, BAR if names else 0))
    return out


def column(pictures, names):
    """One moment, a drawing under the other, so a phone shows each one large."""
    parts = [row([p], [n]) for p, n in zip(pictures, names)]
    out = Image.new("RGB", (parts[0].width, sum(p.height for p in parts)))
    for i, p in enumerate(parts):
        out.paste(p, (0, i * p.height))
    return out


def still(out, first, last, step, crop, scale, *folders):
    rows = []
    for n in range(int(first), int(last) + 1, int(step)):
        ims = [Image.open(Path(f) / f"{n:04d}.png").convert("RGB") for f in folders]
        if crop != "-":
            x, y, w, h = map(int, crop.split(","))
            ims = [i.crop((x, y, x + w, y + h)) for i in ims]
        s = float(scale)
        how = Image.NEAREST if s > 1 else Image.LANCZOS
        ims = [i.resize((round(i.width * s), round(i.height * s)), how) for i in ims]
        rows.append(row(ims, None if rows else [name(f) for f in folders]))
    sheet = Image.new("RGB", (rows[0].width, sum(r.height + GAP for r in rows) - GAP), "#15131c")
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height + GAP
    sheet.save(out, quality=88)


def clip(out, rate, *folders):
    count = min(len(list(Path(f).glob("*.png"))) for f in folders)
    pipe = None
    for n in range(count):
        ims = [Image.open(Path(f) / f"{n:04d}.png").convert("RGB") for f in folders]
        ims = [i.resize((i.width // 2 // 2 * 2, i.height // 2 // 2 * 2), Image.LANCZOS) for i in ims]
        r = column(ims, [name(f) for f in folders])
        if not pipe:
            pipe = subprocess.Popen(
                ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24"]
                + ["-s", f"{r.width}x{r.height}", "-r", rate, "-i", "-", "-c:v", "libx264"]
                + ["-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", out],
                stdin=subprocess.PIPE,
            )
        pipe.stdin.write(r.tobytes())
    pipe.stdin.close()
    if pipe.wait():
        raise SystemExit(f"compare: ffmpeg could not write {out}")


{"still": still, "clip": clip}[sys.argv[1]](*sys.argv[2:])
