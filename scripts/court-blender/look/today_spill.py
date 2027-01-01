"""How far each court's cover is drawn past its solid footprint TODAY, before
its remake: the most the remake's own spill.py may ask for (cut.py).

  python look/today_spill.py <court id>=<folder of today's textures.spec.ts pictures> ...

Writes ../today_spill.json, a row for each piece in the order of the court's
obstacles. Take the pictures from a build that still has today's court.
"""
import json
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from cut import past  # noqa: E402

RECORD = os.path.join(os.path.dirname(HERE), "today_spill.json")
SHARP = 2  # texture px to a game px at High
PAD = 14   # BLOCK_PAD in court-frame.ts


def pieces(folder, court):
    name = re.compile(rf"court-block-{re.escape(court)}-(\d+)-high\.png")
    found = sorted((int(m[1]), m[0]) for m in map(name.fullmatch, os.listdir(folder)) if m)
    if not found or [i for i, _ in found] != list(range(len(found))):
        raise SystemExit(f"{folder}: no whole set of {court}'s cover at High: {found}")
    for _, file in found:
        image = Image.open(os.path.join(folder, file)).convert("RGBA")
        yield {side: round(px, 1) + 0.0 for side, px in past(image, image.width / SHARP - 2 * PAD, SHARP).items()}


def main(*asked):
    record = {}
    if os.path.exists(RECORD):
        with open(RECORD) as f:
            record = json.load(f)
    for court, folder in (one.split("=", 1) for one in asked):
        record[court] = list(pieces(folder, court))
        print(court, *record[court], sep="\n  ")
    with open(RECORD, "w") as f:
        json.dump(record, f, indent=2, sort_keys=True)
        f.write("\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
