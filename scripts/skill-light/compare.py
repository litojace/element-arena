#!/usr/bin/env python3
"""Lays films of one fight side by side (README.md).

  compare.py still OUT.png --row "Dark court=<folder>:<frame>@x,y,w,h" ...
  compare.py clip OUT.mp4 --part "Voltkit=<folder>[:first-last]@x,y,w,h" ...

<folder> holds one film's frames for each strength, `{}` in its path standing
for today (off) and with light (on). x,y,w,h is the part of the screen shown, in a phone's
own pixels.
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

STRENGTHS = [("off", "TODAY"), ("on", "WITH LIGHT")]
FPS = 30
PHONE = 844  # a film's width, in the phone's own pixels
GAP = 8
BAR = 52
NAME = 40
ZOOM = 3
CLIP_WIDTH = 640  # one side of a clip
INK, CREAM = (24, 18, 16), (255, 246, 226)


def across(width):
    return len(STRENGTHS) * (width + GAP) - GAP


def font(size):
    return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", size)


def parse(text):
    """(title, folder, frames, box) of "title=folder[:frames]@x,y,w,h"."""
    title, _, rest = text.partition("=")
    films, _, box = rest.rpartition("@")
    folder, _, frames = films.partition(":")
    if not box or "{}" not in folder:
        raise SystemExit(f"cannot read {text!r}: want title=folder with {{}}[:frames]@x,y,w,h")
    return title, folder, frames, [int(v) for v in box.split(",")]


def frames_of(folder, strength):
    found = sorted(Path(folder.format(strength)).glob("*.png"))
    if not found:
        raise SystemExit(f"no frames in {folder.format(strength)}")
    return found


def shown(path, box, zoom):
    """The box of a frame, `zoom` times the phone's own size."""
    im = Image.open(path).convert("RGB")
    k = im.width / PHONE
    x, y, w, h = box
    im = im.crop([round(v * k) for v in (x, y, x + w, y + h)])
    size = (round(w * zoom), round(h * zoom))
    return im if im.size == size else im.resize(size, Image.LANCZOS)


def heads(page, width, titles=STRENGTHS):
    draw = ImageDraw.Draw(page)
    for i, (_, name) in enumerate(titles):
        draw.text((i * (width + GAP) + width / 2, BAR / 2), name, CREAM, font(26), anchor="mm")


def still(out, rows):
    """A row a court: each at real size above the same enlarged."""
    rows = [parse(r) for r in rows]
    width = max(box[2] for *_, box in rows) * ZOOM
    high = [NAME + box[3] + GAP + box[3] * ZOOM + GAP for *_, box in rows]
    page = Image.new("RGB", (across(width), BAR + sum(high)), INK)
    heads(page, width)
    y = BAR
    for (title, folder, frame, box), h in zip(rows, high):
        ImageDraw.Draw(page).text((12, y + NAME / 2), f"{title}: real size, then {ZOOM}x", CREAM, font(20), anchor="lm")
        for i, (strength, _) in enumerate(STRENGTHS):
            path, x = frames_of(folder, strength)[int(frame)], i * (width + GAP)
            page.paste(shown(path, box, 1), (x + (width - box[2]) // 2, y + NAME))
            page.paste(shown(path, box, ZOOM), (x, y + NAME + box[3] + GAP))
        y += h
    page.save(out)


def clip(out, parts):
    n = 0
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        for title, folder, span, box in map(parse, parts):
            films = [frames_of(folder, strength) for strength, _ in STRENGTHS]
            first, last = (int(v) for v in span.split("-")) if span else (0, min(map(len, films)))
            zoom = CLIP_WIDTH / box[2]
            for f in range(first, last):
                page = Image.new("RGB", (across(CLIP_WIDTH), BAR + round(box[3] * zoom / 2) * 2), INK)
                heads(page, CLIP_WIDTH)
                ImageDraw.Draw(page).text((12, BAR / 2), title, CREAM, font(20), anchor="lm")
                for i, film in enumerate(films):
                    page.paste(shown(film[f], box, zoom), (i * (CLIP_WIDTH + GAP), BAR))
                page.save(Path(tmp) / f"{n:05d}.png", compress_level=1)
                n += 1
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{tmp}/%05d.png"]
            + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", str(out)],
            check=True,
        )
    print(f"{out}: {n / FPS:.1f} s")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("kind", choices=["still", "clip"])
    ap.add_argument("out", type=Path)
    ap.add_argument("--row", "--part", dest="parts", action="append", required=True)
    a = ap.parse_args()
    (still if a.kind == "still" else clip)(a.out, a.parts)


if __name__ == "__main__":
    main()
