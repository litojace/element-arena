#!/usr/bin/env python3
"""Reel 1's line-up as one film (README.md here): nine bands, one an element,
slide up under the header while their two champions stand, cast and win
(lineup.ts films them, draw.ts draws the bands and the header), and the end
card comes up behind the last until it fills the frame. Writes
OUT/raw/lineup.mp4.

    python3 scripts/instagram/reels-2-0/lineup-picture.py <seconds> [still,still]
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.environ.get("REEL_OUT", "reels-2-0")
W, H = 1080, 1920
plan = json.load(open(f"{OUT}/lineup/plan.json"))
FPS, BAND, HEADER, CELL = plan["fps"], plan["band"], plan["header"], plan["cell"]
FRAMES = round(float(sys.argv[1]) * FPS)
STILLS = [int(s) for s in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
# The first band starts whole, right under the header's edge.
START = HEADER + 8
# Seconds the first bands stand still, then the slide takes to reach its
# speed, and to stop.
HOLD, EASE = 0.8, 0.7
# A band's champions cast when its top is here; the second a moment later.
CAST_AT = HEADER + 330
SECOND = 7


def slide():
    """How far the bands have moved on each frame: held, eased in, steady, eased out."""
    n = round(EASE * FPS)
    ramp = (1 - np.cos(np.linspace(0, np.pi, n + 1)[1:])) / 2
    speed = np.ones(FRAMES)
    hold = round(HOLD * FPS)
    speed[:hold], speed[hold : hold + n], speed[-n:] = 0, ramp, ramp[::-1]
    moved = np.concatenate([[0], np.cumsum(speed)[:-1]])
    return moved / moved[-1] * (START + BAND * len(plan["pairs"]))


def shadow():
    """The contact shadow under a champion."""
    im = Image.new("RGBA", (360, 90), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse((50, 22, 310, 68), fill=(20, 14, 10, 105))
    return im.filter(ImageFilter.GaussianBlur(5))


MOVED, SHADOW = slide(), shadow()
bands = [Image.open(f"{OUT}/words/band-{p['element']}.png").convert("RGBA").crop((0, 0, W, BAND)) for p in plan["pairs"]]
end = Image.open(f"{OUT}/words/1-roster-end.png").convert("RGBA")
header = Image.open(f"{OUT}/words/header.png").convert("RGBA").crop((0, 0, W, HEADER + 8))


def cast_frame(i):
    """The frame band `i` is at CAST_AT, or the nearest it comes."""
    return int(np.argmin(np.abs(START + i * BAND - MOVED - CAST_AT)))


def draw(f):
    im = Image.new("RGBA", (W, H), "#141414")
    tops = [round(START + i * BAND - MOVED[f]) for i in range(len(bands))]
    shown = [i for i, top in enumerate(tops) if top < H and top + BAND > 0]
    # All the grounds first, so a tall flame is over the band above, not cut.
    for i in shown:
        im.paste(bands[i], (0, tops[i]))
    for i in shown:
        for k, champion in enumerate(plan["pairs"][i]["champions"]):
            t = plan["cast"] + f - cast_frame(i) - k * SECOND
            t = min(max(0, round(t)), plan["filmed"] - 1)
            figure = Image.open(f"{OUT}/lineup/{champion}-{t:04d}.png").convert("RGBA")
            middle, feet = k * 540 + 270, tops[i] + plan["floor"]
            over(im, SHADOW, middle - SHADOW.width // 2, feet - SHADOW.height // 2)
            over(im, figure, middle - CELL["width"] // 2, round(feet - CELL["feet"]))
    im.paste(header, (0, 0))
    card = round(START + len(bands) * BAND - MOVED[f])
    if card < H:
        im.paste(end, (0, card))
    return im.convert("RGB")


def over(im, figure, x, y):
    """alpha_composite takes no negative place: cut what is off the top."""
    cut = max(0, -y)
    if cut < figure.height and y < H:
        im.alpha_composite(figure.crop((0, cut, figure.width, figure.height)), (x, y + cut))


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
print(f"lineup: {FRAMES} frames, {MOVED.max() / FRAMES:.1f} px a frame on average")
