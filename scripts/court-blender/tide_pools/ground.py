"""What the marsh's ground looks like: short golden turf in low cushions, a
trail trodden to straw, damp earth round the ponds, silt under the water."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P
from .land import BACK, BOARDWALKS, DEEP, F, LAKE, WIDE, from_pond, islets, level, noise, on_trail, outside

# The cushions of lush turf: how wide (px), and how high they stand (drawn px).
CUSHION, CUSHION_HIGH = 330, 4.0
# Where it is lush for certain (px, and how wide): ground that lay too bare.
LUSH_AT = (1296, 742, 150),
TUFT = 17, 8.5      # a painted tuft: px across, and px down to the next row


def tufts(x, y):
    """Turf as a painter lays it: small fans in rows, pale where they end and
    dark where they come out from under the row before. About -1 to 1."""
    wide, deep = TUFT
    x = x + (noise(x, y, 60, 21, 2) - 0.5) * 34
    y = y + (noise(x, y, 80, 22, 2) - 0.5) * 30
    best = np.full(np.shape(x), -9.0, F)
    out = np.zeros(np.shape(x), F)
    row0 = np.floor(y / deep)
    for back in (0, 1, 2):
        row = row0 + back
        shift = np.modf(np.abs(np.sin(row * 91.7) * 437.5))[0]
        u = x / wide + shift
        k = np.floor(u)
        roll = np.modf(np.abs(np.sin(k * 127.1 + row * 311.7) * 4375.85))[0]
        u = (u - k - 0.5) * 2
        # Its top is round and a little ragged; its foot lies on this row.
        top = (row + 0.2) * deep - deep * (1.9 + 0.8 * roll) * np.sqrt(np.clip(1 - u * u, 0, 1))
        here = (y > top) & (row > best)
        t = np.clip((y - top) / (2.4 * deep), 0, 1)
        out = np.where(here, 1 - 2.1 * t + 0.5 * (roll - 0.5), out)
        best = np.where(here, row, best)
    return out


def rim(x, y):
    """How near the meadow's rim a point is: 0 all over the middle, where
    fights are read and the ground stays quiet, to 1 at the edge."""
    return smooth(0.70, 0.95, np.maximum(np.abs(x - WIDE / 2) / (WIDE / 2), np.abs(y - DEEP / 2) / (DEEP / 2)))


def cushions(x, y, hazards, fan):
    """Where the turf is lush and stands higher: 0 to 1, soft at its edge. It
    keeps off the trail, which wore it down. Its edge runs along the tufts (`fan`)."""
    field = noise(x, y, CUSHION, 23, 3) + sum(0.10 * np.exp(-((x - a) / wide) ** 2 - ((y - b) / (0.55 * wide)) ** 2) for a, b, wide in LUSH_AT) + 0.10 * (noise(x, y, 60, 24, 2) - 0.5)
    field = field - 0.16 * smooth(105, 40, np.abs(on_trail(x, y))) - 0.05 * smooth(60, 10, from_pond(x, y, hazards))
    soft = 0.020 - 0.011 * rim(x, y)
    return smooth(0.507 - soft, 0.507 + soft, field + 0.010 * fan)


def trodden(x, y):
    """How bare the trail is worn: 0 to 1."""
    ragged = (noise(x, y, 46, 25, 3) - 0.5) * 36
    off = np.abs(on_trail(x, y)) + ragged
    return smooth(44, 14, off) * smooth(0.22, 0.52, noise(x, y, 150, 26, 3) + 0.10)


def dips(x, y):
    """The damp dips the planks cross."""
    off = np.abs(on_trail(x, y)) + (noise(x, y, 30, 27, 3) - 0.5) * 26
    return np.maximum.reduce([smooth(a - 26, a + 6, x) * smooth(b + 26, b - 6, x) for a, b in BOARDWALKS]) * smooth(52, 26, off)


def turf(x, y, hazards):
    """The meadow: its color, and how high its small forms stand."""
    broad, mid, fine = noise(x, y, 460, 10), noise(x, y, 110, 11), noise(x, y, 24, 12)
    colour = mix(rgb(P.TURF), rgb(P.TURF_LIT), smooth(0.40, 0.62, broad * 0.7 + mid * 0.3))
    fan = tufts(x, y)
    lush = cushions(x, y, hazards, fan)
    deep = mix(rgb(P.LUSH), rgb(P.LUSH_LIT), 0.75 * smooth(0.40, 0.62, mid))
    edge = rim(x, y)
    colour = mix(colour, deep, lush * (0.72 + 0.13 * edge))
    # The sun stands to the left: a cushion's left rim is lit, and its shade
    # falls off its right one, over the shorter turf.
    lit = np.clip(lush - cushions(x - 9, y - 4, hazards, fan), 0, 1)
    shade = np.clip(cushions(x - 8, y - 5, hazards, fan) - lush, 0, 1)
    colour = mix(colour, rgb(P.LUSH_RIM), lit * (0.26 + 0.16 * edge))
    colour = mix(colour, rgb(P.TURF_DEEP), shade * (0.32 + 0.20 * edge))
    how = 0.35 + 0.65 * smooth(0.40, 0.60, noise(x, y, 150, 28, 2))
    worn = trodden(x, y)
    grown = how * (1 - 0.9 * worn)
    colour = colour * (1 + 0.078 * fan * grown)[..., None]
    straw = mix(rgb(P.TRAIL), rgb(P.TRAIL_LIT), smooth(0.35, 0.65, mid))
    straw = mix(straw, rgb(P.TRAIL_DEEP), 0.5 * smooth(0.56, 0.66, fine))
    colour = mix(colour, straw, worn * 0.72)
    # The trail is trodden level: what is laid along it lies flat.
    off = smooth(26, 74, np.abs(on_trail(x, y)))
    up = (CUSHION_HIGH * lush + (broad - 0.5) * 2.5 + (mid - 0.5) * 1.5) * off + 0.35 * fan * grown
    wet = dips(x, y)
    peat = mix(rgb(P.EARTH), rgb(P.CLAY), smooth(0.4, 0.6, fine))
    return mix(colour, peat, wet * 0.60), up - 4 * wet


def under_water(x, y):
    """Silt and mud banks, seen through the lake or standing out of it."""
    fine = noise(x, y, 26, 31)
    silt = mix(rgb(P.SILT), rgb(P.SILT_LIT), 0.5 * smooth(0.35, 0.65, fine))
    return mix(silt, rgb(P.EARTH), 0.55 * smooth(0.45, 0.6, noise(x, y, 80, 32)))


def pond_side(x, y, hazards, colour, up):
    """Round a pond the turf gives way to trampled earth, then falls to the bed."""
    off = from_pond(x, y, hazards)
    ragged = (noise(x, y, 34, 41, 3) - 0.5) * 26 + (noise(x, y, 11, 42, 2) - 0.5) * 7
    earth = mix(rgb(P.EARTH), rgb(P.CLAY), smooth(0.38, 0.62, noise(x, y, 40, 43)))
    earth = mix(earth, rgb(P.CLAY_LIT), 0.6 * smooth(0.62, 0.72, noise(x, y, 9, 44, 2)))
    # Damp at the water, but never darker than it: a pool's ring has to show.
    earth = mix(rgb(P.DAMP), earth, smooth(-1, 7, off))
    bare = smooth(24, 13, off + ragged * 0.7)
    colour = mix(colour, earth, bare * 0.94)
    lush = smooth(74, 34, off + ragged) * (1 - bare)
    colour = mix(colour, rgb(P.LUSH), lush * 0.5)
    # The lip stands a little proud, and its inner side is cut sheer.
    lip = 1.6 * np.exp(-((off - 5) / 5) ** 2)
    up = np.where(off < 46, up * smooth(0, 46, off) + lip, up)
    bed = -11 - 19 * smooth(-4, -62, off)
    inside = smooth(0.4, -2.2, off)
    bottom = mix(rgb(P.SILT), rgb(P.SILT_LIT), smooth(0.4, 0.6, noise(x, y, 18, 45)))
    return mix(colour, np.where((off < -3)[..., None], bottom, rgb(P.DAMP)), inside), up + (bed - up) * inside


def from_cover(x, y, cover):
    """How far a point lies past the nearest cover's solid box (px; in it: 0)."""
    return np.minimum.reduce([np.hypot(np.maximum(np.maximum(o["x"] - x, x - o["x"] - o["w"]), 0), np.maximum(np.maximum(o["y"] - y, y - o["y"] - o["h"]), 0)) for o in cover])


def lie(x, y, layout, dressed):
    """Height and color of the whole land at these points."""
    hazards = layout["hazards"] if dressed else []
    land = level(x, y)
    colour, small = turf(x, y, hazards)
    dry = smooth(LAKE + 4, LAKE + 16, land)
    if hazards:
        colour, small = pond_side(x, y, hazards, colour, small)
    if dressed:
        # Pressed flat under the cover, or the turf would swallow its base.
        small = small * smooth(2, 26, from_cover(x, y, layout["cover"]))
    # The bank behind is wilder: deeper greens, no trail.
    wild = mix(rgb(P.LUSH), rgb(P.TURF), smooth(0.4, 0.65, noise(x, y, 90, 51)))
    wild = wild * (1 + 0.10 * tufts(x, y))[..., None]
    colour = mix(colour, wild, np.maximum(smooth(BACK - 3, BACK - 6, y), islets(x, y)) * 0.95)
    # Along the foot of the bank and at the shore the grass grows deeper.
    near = np.maximum(smooth(52, 0, y - BACK), smooth(-46, -4, outside(x, y)) * (y > 0))
    colour = mix(colour, rgb(P.LUSH) * 0.92, near * smooth(0.3, 0.7, noise(x, y, 60, 52)) * 0.75)
    colour = mix(under_water(x, y), colour, dry)
    up = land + small * dry
    return up.astype(F), (colour * (0.96 + 0.08 * noise(x, y, 26, 12)[..., None])).astype(F)



def surface(x, y, layout, dressed):
    """Where the turf's own skin lies at these points (drawn px up): for what stands on it."""
    return lie(np.asarray(x, F)[None], np.asarray(y, F)[None], layout, dressed)[0][0]
