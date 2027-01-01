"""Every drawing of a sheet side by side, put together from its tiles as the
game does: what a player gets, not what was rendered.

  python -m shallows_water.contact <water> <picture> [--low] [--times=120,180] [--across 5] [--shrink 2]
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shallows_water.sheet import OUT  # noqa: E402

BEHIND = (196, 220, 236, 255)  # a plain sky: white foam shows on it


def drawing(sheet, sheet_map, it):
    """One drawing, from the runs of tiles it is kept as."""
    tile, margin, per_row = sheet_map["tile"], sheet_map["margin"], sheet_map["across"]
    across, down = -(-it["w"] // tile), -(-it["h"] // tile)
    whole = Image.new("RGBA", (across * tile, down * tile))
    n = it["tile"]
    for first, count in zip(it["runs"][::2], it["runs"][1::2]):
        for cell in range(first, first + count):
            x, y = n % per_row * tile, n // per_row * (tile + 2 * margin) + margin
            whole.paste(sheet.crop((x, y, x + tile, y + tile)), (cell % across * tile, cell // across * tile))
            n += 1
    return whole.crop((0, 0, it["w"], it["h"]))


def main():
    a = argparse.ArgumentParser()
    a.add_argument("water")
    a.add_argument("out")
    a.add_argument("--low", action="store_true")
    a.add_argument("--times", default="", help="only these, ms from the hit")
    a.add_argument("--across", type=int, default=5)
    a.add_argument("--shrink", type=int, default=2)
    o = a.parse_args()
    name = os.path.join(OUT, o.water + ("-low" if o.low else ""))
    with open(name + ".json") as f:
        sheet_map = json.load(f)
    sheet = Image.open(name + ".webp").convert("RGBA")
    wanted = [int(t) for t in o.times.split(",") if t]
    shown = [d for c in sheet_map["clips"] for d in c["drawings"] if not wanted or d["at"] in wanted]
    if not shown:
        raise SystemExit(f"contact: {os.path.basename(name)}.json has no drawing at {o.times} ms")
    s = sheet_map["scale"]
    left, top = min(d["left"] for d in shown), min(d["top"] for d in shown)
    wide = int(max(d["left"] + d["w"] / s for d in shown) - left) + 1
    tall = int(max(d["top"] + d["h"] / s for d in shown) - top) + 1
    cell = int(wide * s), int(tall * s)
    page = Image.new("RGBA", (cell[0] * o.across, cell[1] * -(-len(shown) // o.across)), BEHIND)
    for i, d in enumerate(shown):
        picture = drawing(sheet, sheet_map, d)
        at = int((d["left"] - left) * s) + i % o.across * cell[0], int((d["top"] - top) * s) + i // o.across * cell[1]
        page.alpha_composite(picture, at)
    page.resize((page.width // o.shrink, page.height // o.shrink), Image.LANCZOS).convert("RGB").save(o.out, quality=86)
    print(f"{o.out}: {len(shown)} drawings")


if __name__ == "__main__":
    main()
