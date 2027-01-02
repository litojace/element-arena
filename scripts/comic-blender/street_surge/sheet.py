"""Draws the surge and packs it: scenery/drawn/street-surge.webp and .json.

  python -m street_surge.sheet [--low]   (from scripts/comic-blender)
"""
import argparse

import numpy as np

from drawn_sheet import laid, save, tiled, trimmed
from street_surge import surge

SCALE, LOW_SCALE = 0.6, 0.42  # px for each unit
# It runs the street in this time, then crackles on: every drawing melts into
# the next, so that nothing in it goes on or off.
RUN_MS, CRACKLE_MS = 640, 130
HEADS = (1060, 930, 780, 620, 460, 300, 150)
CRACKLES = 6


def moments(low):
    """[when, how it is drawn] of each drawing; Low takes every second one of
    the run, and half the crackles, each for twice as long."""
    step = RUN_MS / len(HEADS)
    run = [(round(i * step), dict(seed=3 + i, head=head)) for i, head in enumerate(HEADS)]
    on = [(RUN_MS + i * CRACKLE_MS, dict(seed=20 + i)) for i in range(CRACKLES)]
    return (run[::2] + on[::2]) if low else run + on


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--low", action="store_true", help="the sheet of a phone on Low graphics")
    o = a.parse_args()
    scale = LOW_SCALE if o.low else SCALE
    tiles, drawings = [], []
    for at, how in moments(o.low):
        cut, (left, top) = trimmed(surge.moment(**how).picture(scale))
        held, runs = tiled(cut)
        middle = (surge.LEFT + surge.RIGHT) / 2
        drawings.append(dict(at=at, left=round(left / scale - middle, 2), top=round(top / scale - surge.GROUND, 2), w=cut.shape[1], h=cut.shape[0], tile=sum(map(len, tiles)), runs=runs))
        tiles.append(held)
    clip = dict(front=False, until=RUN_MS + CRACKLES * CRACKLE_MS, glides=False, meltsFrom=RUN_MS, loopsFrom=RUN_MS, drawings=drawings)
    name = "street-surge" + ("-low" if o.low else "")
    size = save(name, laid(np.concatenate(tiles)), dict(scale=scale, still=RUN_MS, ground=[], clips=[clip]), 78)
    print(f"{name}: {len(drawings)} drawings, {size}")


if __name__ == "__main__":
    main()
