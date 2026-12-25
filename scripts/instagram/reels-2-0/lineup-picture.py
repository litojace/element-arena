#!/usr/bin/env python3
"""Reel 1's line-up as one film (README.md here): one element after another
fills the frame, snapping up on the song's beat, its two champions caught at
the best of their win (lineup.ts films them, draw.ts draws the bands and the
names). Writes OUT/raw/lineup.mp4.

    python3 scripts/instagram/reels-2-0/lineup-picture.py [still,still]
"""
import json
import os
import subprocess
import sys
from functools import lru_cache

from PIL import Image, ImageDraw, ImageFilter

OUT = os.environ.get("REEL_OUT", "reels-2-0")
W, H = 1080, 1920
plan = json.load(open(f"{OUT}/lineup/plan.json"))
FPS, BAND, CELL, PAIRS, STOP = (plan[k] for k in ("fps", "band", "cell", "pairs", "stop"))
FRAMES = round(STOP * len(PAIRS))
STILLS = [int(s) for s in sys.argv[1].split(",")] if len(sys.argv) > 1 else None
# A snap starts this many frames before the beat, and rests this many after.
BEFORE, AFTER = 4, 4
# Within this share of a band from its rest, a band's names fade in and out.
NAMES = 0.3


def place(f):
    """Which band is at rest on frame `f`, between two while it snaps."""
    beat = round(f / STOP)
    t = (f - beat * STOP + BEFORE) / (BEFORE + AFTER)
    if not 0 < beat < len(PAIRS):
        return min(int(f / STOP), len(PAIRS) - 1)
    return beat - 1 + ease(min(max(t, 0), 1))


def ease(t):
    """Slow, fast, slow."""
    return t * t * (3 - 2 * t)


@lru_cache(maxsize=None)
def words(name):
    return Image.open(f"{OUT}/words/{name}.png").convert("RGBA").crop((0, 0, W, BAND["height"]))


def shadow():
    """The contact shadow under a champion."""
    im = Image.new("RGBA", (560, 140), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse((80, 34, 480, 106), fill=(20, 14, 10, 105))
    return im.filter(ImageFilter.GaussianBlur(8))


SHADOW = shadow()


def over(im, figure, x, y):
    """alpha_composite takes no negative place: cut what is off the frame."""
    left, top = max(0, -x), max(0, -y)
    if left < figure.width and top < figure.height and x < W and y < H:
        im.alpha_composite(figure.crop((left, top, figure.width, figure.height)), (x + left, y + top))


def faded(picture, share):
    if share >= 1:
        return picture
    r, g, b, a = picture.split()
    return Image.merge("RGBA", (r, g, b, a.point(lambda v: round(v * share))))


def draw(f):
    im = Image.new("RGBA", (W, H))
    at = place(f)
    tops = {i: round(BAND["rests"] + (i - at) * BAND["height"]) for i in range(-1, len(PAIRS) + 1)}
    shown = [i for i, top in tops.items() if top < H and top + BAND["height"] > 0]
    # All the grounds first, so a tall flame is over the band above, not cut.
    # Above the first band and below the last, their neighbours round the end.
    for i in shown:
        im.paste(words(f"band-{PAIRS[i % len(PAIRS)]['element']}"), (0, tops[i]))
    for i in shown:
        pair = PAIRS[i % len(PAIRS)]
        feet = tops[i] + BAND["floor"]
        for k, champion in enumerate(pair["champions"]):
            t = round(champion["rests"] + f - i * STOP)
            t = min(max(0, t), plan["filmed"] - 1)
            figure = Image.open(f"{OUT}/lineup/{champion['id']}-{t:04d}.png").convert("RGBA")
            middle = k * 540 + 270
            over(im, SHADOW, middle - SHADOW.width // 2, feet - SHADOW.height // 2)
            over(im, figure, middle - CELL["width"] // 2, round(feet - CELL["feet"]))
        away = abs(i - at)
        if away < NAMES:
            over(im, faded(words(f"names-{pair['element']}"), 1 - away / NAMES), 0, tops[i])
    return im.convert("RGB")


if STILLS is not None:
    os.makedirs(f"{OUT}/stills/lineup", exist_ok=True)
    for f in STILLS:
        draw(f).save(f"{OUT}/stills/lineup/{f:04d}.png")
    sys.exit()
os.makedirs(f"{OUT}/raw", exist_ok=True)
ff = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
     "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "10", "-pix_fmt", "yuv444p", f"{OUT}/raw/lineup.mp4"],
    stdin=subprocess.PIPE)
for f in range(FRAMES):
    ff.stdin.write(draw(f).tobytes())
ff.stdin.close()
if ff.wait():
    sys.exit(f"lineup-picture: ffmpeg failed writing {OUT}/raw/lineup.mp4")
print(f"lineup: {FRAMES} frames, {STOP:.2f} a stop")
