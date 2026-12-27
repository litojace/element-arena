#!/usr/bin/env python3
"""Reel 1's line-up as one film (README.md here): all 18 champions on four
steps, as for a class photo. They stand, and row after row, the front one
first, does its win, at its best on the song's beat (lineup.ts films them,
draw.ts draws the steps). Writes OUT/raw/lineup.mp4.

    python3 scripts/instagram/reels-2-0/lineup-picture.py [still,still]
"""
import json
import os
import subprocess
import sys

from PIL import Image

from lineup_film import Film
from lineup_shadow import shadow

OUT = os.environ.get("REEL_OUT", "reels-2-0")
W, H = 1080, 1920
plan = json.load(open(f"{OUT}/lineup/plan.json"))
FPS, CELL, ROWS, FRAMES = (plan[k] for k in ("fps", "cell", "rows", "frames"))
FILMS = {c["id"]: Film(OUT, plan, c) for row in ROWS for c in row}
STEPS = Image.open(f"{OUT}/words/lineup-steps.png").convert("RGBA")
STILLS = [int(s) for s in sys.argv[1].split(",")] if len(sys.argv) > 1 else None


def film_frame(champion, f):
    """The frame of its film a champion is on, on frame `f` of the picture."""
    t = f - champion["best"] + champion["bestInFilm"]
    if not 0 <= t < champion["filmed"]:
        sys.exit(f"lineup-picture: {champion['id']}'s film has no frame {t} (picture {f})")
    return t


def draw(f):
    im = STEPS.copy()
    for row in ROWS:
        # A row's shadows first: nobody's lies on a neighbour.
        for champion in row:
            film, t = FILMS[champion["id"]], film_frame(champion, f)
            if not film.whole(t):
                sys.exit(f"lineup-picture: {champion['id']} is see-through on frame {f} (its film's {t})")
            under = shadow(film, t, plan)
            if under:
                im.alpha_composite(
                    under, (round(champion["x"]) - under.width // 2, champion["floor"] - under.height // 2))
        for champion in row:
            im.alpha_composite(
                FILMS[champion["id"]].frame(film_frame(champion, f)).crop(
                    (max(0, CELL["width"] // 2 - round(champion["x"])), 0, CELL["width"], CELL["height"])),
                (max(0, round(champion["x"]) - CELL["width"] // 2),
                 round(champion["floor"] - CELL["feet"] - champion["drop"])))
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
print(f"lineup: {FRAMES} frames")
