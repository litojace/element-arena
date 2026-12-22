"""One attack in several looks, side by side: a film strip and a clip.

python3 scripts/boss-skills/compare.py <out without extension> <recording>-<skill>
    --looks "Today=<folder>" "A · Broken Court=<folder>" ...
    --frames 40,53,60,75   the strip's moments (from the skill's first frame)
    [--crop 130,20,710,360] [--hit 52]   the frame it strikes (the strip's times)

The folders hold film.ts's frames with --shots=all, taken at one size.
"""
import argparse
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FPS = 30
PAGE = 844
INK, CREAM, GOLD = "#17120f", "#fff4dc", "#ffc83d"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
LABEL, GAP = 30, 4
# Wide enough for a desktop, light enough for a phone.
CLIP = 1920


def frames_of(folder: str, name: str) -> dict[int, Path]:
    found = {
        int(m[1]): f
        for f in Path(folder).iterdir()
        if (m := re.fullmatch(re.escape(name) + r"-(\d{4})\.png", f.name))
    }
    if not found:
        raise SystemExit(f"{folder} has no frames of {name}")
    return found


def picture(path: Path, crop) -> Image.Image:
    """The cut in the page's px, from a picture taken at any density."""
    whole = Image.open(path).convert("RGB")
    k = whole.width / PAGE
    return whole.crop([round(v * k) for v in crop])


def size_of(looks, crop):
    return picture(next(iter(looks[0][1].values())), crop).size


def write(draw, x, y, text, size, color):
    draw.text((x, y), text, font=ImageFont.truetype(FONT, size), fill=color)


def strip(out: Path, looks, moments, crop, hit):
    """Looks across, moments down: the same instant reads along a row."""
    w, h = size_of(looks, crop)
    side = 78
    sheet = Image.new(
        "RGB",
        (side + len(looks) * (w + GAP), LABEL + len(moments) * (h + GAP)),
        INK,
    )
    draw = ImageDraw.Draw(sheet)
    for i, (label, frames) in enumerate(looks):
        x = side + i * (w + GAP)
        write(draw, x + 8, 5, label, 17, GOLD)
        for k, f in enumerate(moments):
            sheet.paste(picture(frames[f], crop), (x, LABEL + k * (h + GAP)))
    for k, f in enumerate(moments):
        y = LABEL + k * (h + GAP) + 8
        write(draw, 6, y, f"{(f - hit) / FPS:+.2f} s", 14, CREAM)
        if f == hit:
            write(draw, 6, y + 20, "STRIKE", 14, GOLD)
    sheet.save(out.with_suffix(".webp"), quality=88, method=5)


def clip(out: Path, looks, crop):
    w, h = size_of(looks, crop)
    first = max(min(frames) for _, frames in looks)
    last = min(max(frames) for _, frames in looks)
    with tempfile.TemporaryDirectory() as folder:
        for n, f in enumerate(range(first, last + 1)):
            wide = Image.new("RGB", (len(looks) * (w + GAP), LABEL + h), INK)
            draw = ImageDraw.Draw(wide)
            for i, (label, frames) in enumerate(looks):
                write(draw, i * (w + GAP) + 8, 5, label, 17, GOLD)
                wide.paste(picture(frames[f], crop), (i * (w + GAP), LABEL))
            wide.save(f"{folder}/{n:04d}.bmp")
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS)]
            + ["-i", f"{folder}/%04d.bmp", "-vf", f"scale={CLIP}:-2"]
            + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19"]
            + ["-movflags", "+faststart", str(out.with_suffix(".mp4"))],
            check=True,
        )


def main():
    args = argparse.ArgumentParser()
    args.add_argument("out", type=Path)
    args.add_argument("name")
    args.add_argument("--looks", nargs="+", required=True)
    args.add_argument("--frames", required=True)
    args.add_argument("--crop", default="130,20,710,360")
    args.add_argument("--hit", type=int, default=0)
    a = args.parse_args()
    looks = [
        (label, frames_of(folder, a.name))
        for label, folder in (look.split("=", 1) for look in a.looks)
    ]
    crop = tuple(int(v) for v in a.crop.split(","))
    a.out.parent.mkdir(parents=True, exist_ok=True)
    strip(a.out, looks, [int(f) for f in a.frames.split(",")], crop, a.hit)
    clip(a.out, looks, crop)


if __name__ == "__main__":
    main()
