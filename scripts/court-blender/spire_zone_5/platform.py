"""The fifth zone's platform: warm sand-colored stone, short rays of dull gold round the
ring and a small sun in each corner. Worn and broken: a danger line is whole."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.inlay import left_of, round_the_ring
from spire.paving import SQUASH, Floor, over_land

from .palette import P

DEEP = "#a37f98", "#cf9b98"  # the land far down, in the rose haze of the dawn
# The suns: x, y, px across. None where a fight starts.
SUNS = (246, 190, 30), (1354, 190, 30), (246, 692, 30), (1354, 692, 30)


def suns(x, y, colour):
    """A round face, a thin ring and twelve rays between two rings."""
    for a, b, r in SUNS:
        dx, dy = x - a, (y - b) / SQUASH
        far, turn = np.hypot(dx, dy) / r, np.arctan2(dy, dx)
        px = 1 / r
        ray = np.abs(((turn / (2 * np.pi) * 12) + 0.5) % 1 - 0.5) * 2 * np.pi / 12 * far   # across it, of r
        wide = 0.15 * np.clip((0.98 - far) / 0.44, 0, 1)
        lines = np.maximum(smooth(px, -px * 0.2, np.abs(far - 0.42) - 0.03), smooth(px, -px * 0.2, ray - wide) * (far > 0.52) * (far < 1))
        face = smooth(0.30 + px, 0.30 - px, far)
        gold = np.maximum(lines, face)
        colour = mix(colour, rgb(P.joint), 0.34 * smooth(1.0 + 5 * px, 1.0, far) * (1 - gold))
        colour = mix(colour, rgb(P.vein), 0.94 * gold)
    return colour


LONG, SHORT = 150, 78   # a ray's length, every other one (px)


def rays(x, y, colour):
    """The sun's rays round the ring: no line joins them, and no two are as long."""
    k, off, out = round_the_ring(x, y, 16, np.pi / 16)
    long = np.where(k % 2 == 0, LONG, SHORT) * (0.86 + 0.28 * ((k * 7) % 16) / 15)
    half = np.where(k % 2 == 0, 6.5, 5.5) * np.clip(1 - (out - 8) / long, 0, 1)
    on = smooth(7, 9, out) * (out < 8 + long)
    here = left_of(x, y, 51)
    seat = on * smooth(half + 2.6, half + 0.8, np.abs(off)) * here
    gold = on * smooth(half + 0.5, half - 0.6, np.abs(off)) * here
    colour = mix(colour, rgb(P.joint), 0.42 * seat * (1 - gold))
    colour = mix(colour, rgb(P.vein), 0.88 * gold)
    return mix(colour, rgb(P.rune), 0.42 * gold * (off < 0))      # the side that takes the sun


def inlay(x, y, colour):
    return rays(x, y, suns(x, y, colour))


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.94, 0.95, 0.92, 0.85, 0.79)), inlay=inlay, joint=0.92)
lie = over_land(FLOOR, DEEP)
