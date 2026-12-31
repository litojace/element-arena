"""The glasshouse's floor, the tiled aisles past the beds, and the garden
round it. The floor is quiet on purpose: the game draws gold rings, mirrors
and beams of light on it."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P

F = np.float32
SQUASH = 0.65
SLAB = 160         # px across a slab; as deep as it is wide
AISLE = 262        # how far past the floor the house reaches on each side (px)
YARD = -58         # how low the garden toward us lies (drawn px)
POOL = 800, 1050, 330, 46  # its middle, half its width and half its depth
CALM = 0.8


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / SQUASH, wide, 1700 + seed, octaves)


def roll(i, j, k):
    """Chance, 0 to 1, that belongs to a slab and a question `k`."""
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def tiles(x, deep, size):
    """The tile each point lies on, and how far off its edge it is (px)."""
    i, j = np.floor(x / size), np.floor(deep / size)
    a, b = x - i * size, deep - j * size
    return i, j, np.minimum(np.minimum(a, size - a), np.minimum(b, size - b)), a - size / 2, b - size / 2


def marble(x, y):
    """Broad square slabs, a small honey diamond where four of them meet."""
    deep = (y - 450) / SQUASH
    fine, mid = noise(x, y, 24, 1), noise(x, y, 130, 2)
    i, j, edge, dx, dy = tiles(x - 800 + SLAB / 2, deep + SLAB / 2, SLAB)
    pick = (roll(i, j, 1) * len(P.SLABS)).astype(int).clip(0, len(P.SLABS) - 1)
    colour = np.stack([rgb(c) for c in P.SLABS]).astype(F)[pick]
    # Each slab's veins run its own way, soft as smoke.
    turn = roll(i, j, 2) * np.pi
    way = dx * np.sin(turn) + dy * np.cos(turn) + (noise(x, y, 90, 3) - 0.5) * 120 + 60 * (roll(i, j, 3) - 0.5)
    colour = mix(colour, rgb(P.VEIN), 0.34 * smooth(5, 0, np.abs(way)) * smooth(0.40, 0.62, mid))
    colour = mix(colour, rgb(P.LIT), 0.30 * smooth(0.50, 0.72, noise(x, y, 300, 4)))
    joint = smooth(2.4, 0.8, edge)
    colour = mix(colour, rgb(P.JOINT), 0.50 * joint)
    corner = (SLAB / 2 - np.abs(dx)) + (SLAB / 2 - np.abs(dy))
    inset = smooth(17.5, 16, corner)
    colour = mix(colour, rgb(P.INSET), 0.62 * inset)
    colour = mix(colour, rgb(P.JOINT), 0.5 * smooth(2.0, 0.6, np.abs(corner - 17)))
    return colour * (0.985 + 0.03 * fine)[..., None], -1.1 * joint * (1 - inset)


def border(x, y, colour, up):
    """A honey band along all four sides, a thin bronze line on both its edges."""
    off = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y) / SQUASH)
    band = smooth(33, 35, off) * smooth(77, 75, off)
    colour = mix(colour, rgb(P.BORDER) * (0.95 + 0.1 * noise(x, y, 40, 6))[..., None], 0.62 * band)
    for at in (34, 76):
        colour = mix(colour, rgb(P.BORDER_DARK), 0.62 * smooth(2.4, 1.2, np.abs(off - at)))
    return colour, up * (1 - band)


def roof_shade(x, y):
    """The shade of the glass roof's bars: broad, soft, hardly there."""
    along = x - 0.42 * (y / SQUASH)
    bar = lambda t, every, wide: smooth(wide, wide * 0.3, np.abs((t / every - np.floor(t / every) - 0.5) * every))
    return np.maximum(bar(along + 90, 400, 13), bar(y / SQUASH + 60, 460, 11))


def floor(x, y):
    colour, up = marble(x, y)
    colour = mix(rgb(P.STONE), colour, CALM)
    colour, up = border(x, y, colour, up)
    return colour * (1 - 0.035 * roof_shade(x, y))[..., None], up


def aisle(x, y):
    """Small checked tiles, cream and faded rose."""
    i, j, edge, _, _ = tiles(x, y / SQUASH, 46)
    colour = mix(rgb(P.TILE), rgb(P.TILE_ROSE), ((i + j) % 2) * 0.5)
    colour = colour * (0.93 + 0.14 * roll(i, j, 5))[..., None]
    joint = smooth(2.0, 0.7, edge)
    return mix(colour, rgb(P.JOINT), 0.5 * joint), -0.8 * joint


def garden(x, y):
    """Mown lawns in stripes, a gravel walk along the house and round the pool."""
    broad, mid, fine = noise(x, y, 380, 10), noise(x, y, 100, 11), noise(x, y, 22, 12)
    stripe = smooth(-0.15, 0.15, np.sin((x + 0.3 * y) / 34))
    grass = mix(mix(rgb(P.LAWN_DARK), rgb(P.LAWN), 0.45 + 0.55 * stripe), rgb(P.LAWN_LIT), 0.6 * smooth(0.45, 0.7, broad))
    grass = grass * (0.88 + 0.24 * fine)[..., None]
    gravel = mix(rgb(P.GRAVEL), rgb(P.GRAVEL_LIT), smooth(0.35, 0.65, mid)) * (0.94 + 0.12 * fine)[..., None]
    side = np.maximum(-AISLE - x, x - 1600 - AISLE)
    walk = np.maximum(smooth(92, 88, np.abs(side - 60) + 40), smooth(118, 114, np.abs(x - 800) * 0) * 0)
    front = smooth(965, 969, y) * smooth(1004, 1000, y)
    px, py, pw, ph = POOL
    pool = np.maximum(np.abs(x - px) - pw, (np.abs(y - py) - ph) / SQUASH)
    walk = np.maximum(np.maximum(walk, front), smooth(46, 42, pool))
    colour, up = mix(grass, gravel, walk), 1.8 * (1 - walk) * (0.6 + fine)
    wet = smooth(1, -2, pool)
    water = mix(rgb(P.POOL_DEEP), rgb(P.POOL), smooth(0.35, 0.62, noise(x, y, 70, 14))) * (0.97 + 0.06 * smooth(0.55, 0.62, noise(x, y * 2.4, 34, 15)))[..., None]
    return mix(colour, water, wet), up * (1 - wet) - 7 * wet


def level(x, y):
    """How the land lies: the house on its terrace, the garden below it."""
    side = np.maximum(-AISLE - 14 - x, x - 1600 - AISLE - 14)
    return YARD * np.maximum(smooth(894, 898, y), smooth(0, 6, side) * smooth(-90, 700, y))


def lie(x, y, layout, dressed):
    colour, up = floor(x, y)
    out = np.maximum.reduce([-x, x - 1600, -y, y - 893])
    if (out > 0).any():
        c, h = aisle(x, y)
        past = smooth(-0.5, 0.5, out)
        colour, up = mix(colour, c, past), up + (h - up) * past
        c, h = garden(x, y)
        side = np.maximum(-AISLE - x, x - 1600 - AISLE)
        wild = smooth(-0.5, 0.5, np.maximum(np.maximum(side, y - 894), -80 - y))
        colour, up = mix(colour, c, wild), up + (h - up) * wild
    return (up + level(x, y)).astype(F), colour.astype(F)
