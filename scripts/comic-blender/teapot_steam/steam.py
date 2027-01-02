"""The teapot's steam, drawn by moments: two soft wisps out of its spout, by
turns. While one goes up, thins and is gone, the other leaves the spout. The
puffs are the soup's (soup_hearth/steam.py), so both steam alike.

Lengths are the frame's units, in one drawing's own room: the spout's mouth is
in its middle, near its foot.
"""
import math

import trailkit  # noqa: F401
from soup_hearth.steam import Puff, Steam, picture

DRAWINGS, EVERY = 40, 1000 / 12   # as LOOPS has them (backdrops/loops.ts)
ROUND = DRAWINGS * EVERY
ROOM = (160, 360)                 # one drawing's width and height
MOUTH = (80, 345)                 # the middle of the spout's mouth
PUFFS_A_WISP = 26               # so close behind each other that they are one ribbon


def _wisp(begins, leans, high, seed):
    """One wisp a round: it swells from nothing, and its last puff is small,
    so it comes and goes as a breath does."""
    for i in range(PUFFS_A_WISP):
        along = i / (PUFFS_A_WISP - 1)
        full = math.sin(math.pi * (0.03 + 0.92 * along)) ** 0.8
        sways = leans * math.sin(2.4 * along + seed)
        for again in range(-2, 2):
            yield Puff(x=MOUTH[0] + 2.5 * math.sin(3 * along + seed), born=begins + 0.46 * ROUND * along + again * ROUND, lives=2300,
                       high=high * (0.80 + 0.20 * full), big=10.5 + 9 * full, thick=0.36 * full, seed=seed + 0.11 * i, leans=sways, tail=2.2)


TEAPOT = Steam(puffs=(*_wisp(0.0, 24, 290, 11), *_wisp(0.5 * ROUND, -20, 250, 37)),
               box=(0, 0, *ROOM), rim=MOUTH[1], thins=(90, 300), firelit=0.25)


def drawing(nth, scale):
    return picture(nth * EVERY, scale, TEAPOT)
