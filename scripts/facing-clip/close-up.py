#!/usr/bin/env python3
"""Films of one fight as one close-up, one above the other.

    close-up.py OUT FILE WIDTH FIRST LAST NAME...

OUT is the folder facing-clip.spec.ts wrote to, the NAMEs its films from top to
bottom, FIRST and LAST the frames to show, WIDTH how much of the 844-wide
screen each shows. All show the same place: it follows the middle of the first
film's fighters, or whoever is played, smoothly.
"""

import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

SCREEN, PANE = (844, 390), (844, 390)
FPS = 30
SCOREBOARD = 43  # how far down the screen it reaches
BUTTONS = 572  # where they start, when you play
CALM = 0.12  # how much of the way to the fighters the view goes in a frame


def view_centres(drawn, only):
    """Where the view looks in each frame, 0 to 1 across the screen."""
    at = None
    for frame in drawn:
        spots = [f["at"] for f in frame if f["at"] and (not only or f["id"] in only)]
        goal = [(min(s[i] for s in spots) + max(s[i] for s in spots)) / 2 for i in (0, 1)]
        at = [a + (g - a) * CALM for a, g in zip(at or goal, goal)]
        yield at


def crop(path, centre, width, right_edge):
    picture = Image.open(path).convert("RGB")
    scale = picture.width / SCREEN[0]
    w, h = width * scale, width * PANE[1] / PANE[0] * scale
    x = min(max(centre[0] * picture.width - w / 2, 0), right_edge * scale - w)
    # A fighter's feet are its place; its name stands above. The scoreboard stays out.
    y = min(max(centre[1] * picture.height - h * 0.68, SCOREBOARD * scale), picture.height - h)
    return picture.resize(PANE, Image.LANCZOS, box=(x, y, x + w, y + h))


def main(out, file, width, first, last, *names):
    out = Path(out)
    films = [json.loads((out / f"{name}.json").read_text()) for name in names]
    # Whoever is played stays in view; else everyone does.
    mine = {f["id"] for f in films[0]["drawn"][0] if f["id"] == "me"}
    centres = list(view_centres(films[0]["drawn"], mine if films[0]["who"] in ("flee", "circle") else None))
    writer = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24"]
        + ["-s", f"{PANE[0]}x{PANE[1] * len(names)}", "-r", str(FPS), "-i", "-"]
        + "-c:v libx264 -pix_fmt yuv420p -crf 17 -movflags +faststart".split()
        + [file],
        stdin=subprocess.PIPE,
    )
    for n in range(int(first), min(int(last), len(centres))):
        sheet = Image.new("RGB", (PANE[0], PANE[1] * len(names)))
        for i, name in enumerate(names):
            sheet.paste(crop(out / f"{name}-frames" / f"{n:04d}.jpg", centres[n], float(width), BUTTONS if mine else SCREEN[0]), (0, i * PANE[1]))
            words = out / f"{name}.png"
            if words.exists():
                mark = Image.open(words).convert("RGBA")
                # Low on the left: names stand above the fighters.
                sheet.paste(mark, (6, (i + 1) * PANE[1] - mark.height - 2), mark)
        writer.stdin.write(sheet.tobytes())
    writer.stdin.close()
    if writer.wait():
        sys.exit(f"ffmpeg could not write {file}")


if __name__ == "__main__":
    if len(sys.argv) < 7:
        sys.exit(__doc__)
    main(*sys.argv[1:])
