"""The soup's steam as it rises, drawn by moments: one or two slow wisps all
the time, and one plump puff pushed up by each note the pot sings. Every puff
is born in the pot's mouth and goes up from there: it swells, rolls over
itself, runs into its neighbors, thins, and is gone up the chimney, behind
the arch's stones.

Lengths are the frame's units (3600 by 900); moments ms of its picture.
"""
import math
import os
import sys
from dataclasses import dataclass

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402

import world_noise as wn  # noqa: E402
from noise import mix, rgb, smooth  # noqa: E402

F = np.float32
# The pot's notes (POT_SINGS, backdrops/premiere-places.ts), and how high the
# puff of each goes: as the tune does.
NOTES = tuple(zip((1000, 1500, 2000, 2500), (150, 168, 186, 208)))
SLOW = 2000     # one round of the slow steam there always is, ms
CALM = 4000     # from here on there is only that, so here it begins again
ENDS = CALM + SLOW
EVERY = 80
MOMENTS = tuple(range(0, ENDS, EVERY))
MOUTH = (1238, 1432, 475)  # its left and right end, and the rim's upper edge
BOX = (1150, 336, 370, 142)  # left, top, width, height
# The foot of the arch's stones, off the picture: the pot hangs behind them.
ARCH = ((1130, 381), (1173, 360), (1183, 359), (1232, 348), (1283, 342), (1293, 347), (1341, 348), (1360, 342), (1413, 345), (1477, 359), (1530, 380))
LIGHT, SHADE, FIRELIT = "#fff8ec", "#b9aca6", "#f6bd8b"


@dataclass(frozen=True)
class Puff:
    x: float
    born: float
    lives: float
    high: float   # how far up it gets
    big: float    # its radius as it leaves the pot; it swells to over twice that
    thick: float
    seed: float
    leans: float = 0.0  # where it wavers to on its way up
    tail: float = 1.0   # how much of it still hangs down toward the pot
    opens: float = 1.75  # how much it swells on its way
    drifts: float = 0.0  # how far the air of the room carries it by its top
    curls: float = 0.0  # how far it swings out of its way in one slow curl


def _note(nth, sung, high):
    """One plump puff, its place along the mouth never the last one's, and a
    small one or two that come with it in their own time."""
    x = (1322, 1356, 1312, 1344)[nth]
    side = (-1, 1)[nth % 2]
    yield Puff(x, sung - 30, 1340, high, 31, 1.25, 3.1 * nth + 1, 9 * side)
    yield Puff(x + side * 52, sung + 110 + 35 * (nth % 3), 1180, high * 0.72, 22, 0.75, 5.3 * nth + 2, -6 * side)
    if nth != 1:
        yield Puff(x - side * (58 - 5 * nth), sung + 250 - 40 * nth, 1080, high * 0.58, 18, 0.55, 7.7 * nth + 3, 5 * side)


def _slow(x, late, **how):
    """One that comes again every round."""
    return [Puff(x, late + n * SLOW, **how) for n in range(-2, 1 + ENDS // SLOW)]


def _wisp(x, sways, high, big, thick, seed, links=9):
    """A slow one that never ends: soft puffs so close behind each other that
    they are one ribbon, which wavers from where it leaves the soup."""
    for i in range(links):
        turn = 2 * math.pi * i / links
        yield from _slow(x + 0.5 * sways * math.sin(turn), SLOW * i / links, lives=2100, high=high * (1 + 0.08 * math.sin(2 * turn)),
                         big=big, thick=thick * (1 + 0.45 * math.sin(turn + seed)), seed=seed + 0.37 * i, leans=sways * (0.6 + math.cos(turn)), tail=2.4)


PUFFS = (
    # What lies on the soup, low and close, which the rest comes out of.
    *(w for i, x in enumerate((1262, 1392, 1318, 1414, 1284, 1356)) for w in _slow(x, SLOW * i / 6, lives=1500, high=20 + 5 * (i % 3), big=21, thick=0.62, seed=20 + i, tail=0.4)),
    *_wisp(1296, 10, 138, 12, 0.34, 31),
    *_wisp(1384, 7, 112, 10, 0.28, 57),
    *(p for nth, (sung, high) in enumerate(NOTES) for p in _note(nth, sung, high)),
)
# A puff is a ring of soft balls round a heart: across, up, how large.
BALLS = ((0, 0, 1.0), (-0.62, 0.10, 0.72), (0.60, -0.02, 0.76), (-0.30, 0.52, 0.66), (0.34, 0.50, 0.60), (0.05, -0.55, 0.70), (-0.40, -0.42, 0.55), (0.46, -0.48, 0.52))


@dataclass(frozen=True)
class Steam:
    """What steams: its puffs, the part of the frame its picture holds, and
    the edge it rises from."""
    puffs: tuple
    box: tuple            # left, top, width, height
    rim: float            # the row of the edge they come out over
    thins: tuple = (30, 128)   # how far over the rim it begins to thin, and is thinnest
    arch: tuple = ()      # the foot of what hangs before its top, if anything does
    firelit: float = 0.45      # how much of a fire's light lies on its foot


SOUP = Steam(PUFFS, BOX, MOUTH[2], arch=ARCH)


def _thickness(one, t, x, y, rim):
    """How much of one puff there is at each point, and how lit it is."""
    a = (t - one.born) / one.lives
    if not 0 < a < 1:
        return None
    up = one.high * (1 - (1 - a) ** 1.8)
    swells = one.big * (0.62 + one.opens * a ** 0.8)
    mid = one.x + one.leans * math.sin(2.6 * a + 0.2 * one.seed) * a
    mid += one.drifts * a ** 1.4 + one.curls * a ** 0.6 * (1 - 0.4 * a) * math.sin(2 * math.pi * 1.7 * a + one.seed)
    foot = rim + 0.55 * one.big - up
    # Its own curls go up with it, and open as it does.
    wide = (1 + 1.3 * a) * (0.45 + 0.55 * one.big / 31)
    curl = wn.at((x - mid) / wide + 300 * one.seed, (y - foot) / wide + 55 * a, 26, 883, 4) - 0.5
    fine = wn.at((x - mid) / wide + 170 * one.seed, (y - foot) / wide + 90 * a, 11, 311, 3) - 0.5
    bent_x, bent_y = x + curl * swells * 0.9, y + fine * swells * 0.45
    much, lit = np.zeros(x.shape, F), np.zeros(x.shape, F)
    for i, (across, above, size) in enumerate(BALLS):
        # It rolls: its sides turn over outward, as smoke that is pushed does.
        side = 1 if across >= 0 else -1
        turn = side * 1.5 * a + 0.35 * math.sin(one.seed + 2 * i)
        cx = across * math.cos(turn) + above * math.sin(turn)
        cy = above * math.cos(turn) - across * math.sin(turn)
        r = size * swells * (0.86 + 0.14 * math.sin(one.seed * i + 3 * a))
        dx = (bent_x - mid - cx * swells) / r
        down = bent_y - (foot - cy * swells)
        dy = down / (r * np.where(down > 0, 1 + one.tail * 0.55 * (1 - a), 1))
        ball = np.exp(-1.7 * (dx * dx + dy * dy)).astype(F)
        much += ball * (0.55 if i else 0.8)
        lit += ball * (0.5 - 0.5 * np.clip(0.9 * dy - 0.35 * dx, -1, 1))
    much = np.maximum(0, much * (1 + 1.3 * curl + 0.7 * fine) - (0.10 + 0.24 * a))
    return much * one.thick * smooth(0, 0.10, a) * (1 - a) ** 1.25, lit


def picture(t, scale, of=SOUP):
    """The steam at t, `scale` px for each unit: colour and how much it hides."""
    left, top, w, h = of.box
    y, x = np.mgrid[0:round(h * scale), 0:round(w * scale)].astype(F)
    x, y = (x + 0.5) / scale + left, (y + 0.5) / scale + top
    much, lit, held = np.zeros(x.shape, F), np.zeros(x.shape, F), np.full(x.shape, 1e-4, F)
    for one in of.puffs:
        found = _thickness(one, t, x, y, of.rim)
        if found is None:
            continue
        m, light = found
        much += m
        lit += m * light
        held += m
    # Thick just over the rim, and all but gone at its top.
    much *= 1.12 - 0.8 * smooth(*of.thins, of.rim - y)
    hides = 0.86 * (1 - np.exp(-1.05 * much))
    hides *= smooth(of.rim - 0.5, of.rim - 2.5, y)
    if of.arch:
        hides *= smooth(-0.5, 1.5, y - np.interp(x[0], *zip(*of.arch))[None])
    colour = mix(rgb(SHADE), rgb(LIGHT), smooth(0.15, 0.95, lit / held))
    colour = mix(colour, rgb(FIRELIT), smooth(of.rim - 90, of.rim, y) * of.firelit)
    return np.dstack([colour, hides]).astype(F)
