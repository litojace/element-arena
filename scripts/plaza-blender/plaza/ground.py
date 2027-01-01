"""The Plaza's ground: the meadow with its light and its swells, the sand
under the paths, the mown infield. Colors and heights for the sheet
(court-blender/sand.py), and the blades that grow from it."""
import plazakit  # noqa: F401
import numpy as np
import terrain
from game_view import UP, place
from noise import mix, rgb, smooth, to_linear

import world_noise as wn

from . import palette as P
from . import pitch, river

F = np.float32
SQUASH = 0.65
RAGGED = 13  # px, how far the grass wanders over the edge of a path
TRIMMED = 26  # px, how far from a curb the grass is kept short and its edge straight
MOWN = 54  # px, one stripe of the infield
SHORT = 3.6  # px, how high mown grass stands, and how far it keeps from a curb: none reaches over its edge


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground, its blobs `wide` px across."""
    return wn.at(x, y / SQUASH, wide, 700 + seed, octaves)


def meadow(x, y):
    """The grass's color: broad patches in sun and shade, drier here and there."""
    broad, mid, fine = noise(x, y, 460, 1, 3), noise(x, y, 130, 2, 3), noise(x, y, 34, 3, 3)
    c = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.42, 0.68, broad * 0.6 + mid * 0.4) * 0.75)
    c = mix(c, rgb(P.GRASS_DEEP), smooth(0.55, 0.34, broad * 0.35 + mid * 0.65) * 0.85)
    c = mix(c, rgb(P.GRASS_DRY), smooth(0.60, 0.74, noise(x, y, 210, 4, 3)) * 0.40)
    c = mix(c, rgb(P.GRASS_LIT), (1 - kept(x, y)) * 0.38)
    return c * (0.94 + 0.12 * fine)[..., None]


def kept(x, y):
    """How long the grass is left: 0 where it is mown, 1 where it grows."""
    return smooth(0.40, 0.62, noise(x, y, 330, 11, 2))


def infield(x, y, track):
    stripe = np.floor((x - track["cx"]) / MOWN).astype(int) % 2
    return np.where(stripe[..., None] == 0, rgb(P.MOWN_DARK), rgb(P.MOWN_LIT))


def turf(x, y, where):
    """The color of mown grass: the pitch's, or the track's infield's."""
    return np.where((where.pitch(x, y) < 0)[..., None], pitch.turf(x, y, where.layout["pitch"]), infield(x, y, where.layout["track"]))


def sand(x, y):
    mid, fine = noise(x, y, 90, 5, 3), noise(x, y, 12, 6, 2)
    c = mix(rgb(P.SAND), rgb(P.SAND_DEEP), smooth(0.40, 0.70, mid) * 0.5)
    return c * (0.95 + 0.10 * fine)[..., None]


def earth(x, y):
    """A flower bed's soil, raked."""
    return rgb(P.BED_SOIL) * (0.80 + 0.40 * noise(x, y, 7, 13, 3))[..., None]


def woods(x, where):
    """How deep in the woods at the map's west and east ends: 0 to 1."""
    wide = where.layout["size"][0]
    return smooth(60, where.layout["margin"], np.maximum(-x, x - wide))


def wild(x, y, where):
    """0 along a curb, where a gardener trims the grass; 1 away from it."""
    return smooth(0, TRIMMED, where.built(x, y))


def edge(x, y, where):
    """Px of ground to where the grass ends: ragged along a path, a clean line
    along a curb."""
    return where.meadow(x, y) + (noise(x, y, 30, 7, 3) - 0.5) * RAGGED * wild(x, y, where)


def lie(x, y, where):
    """Height (drawn px) and color of the ground at these points."""
    gap = edge(x, y, where)
    mown = where.mown(x, y)
    green = np.where(mown[..., None], turf(x, y, where), meadow(x, y)) * (1 - 0.26 * woods(x, where))[..., None]
    # Grass hides the soil it stands in; along a stone's edge a little shows,
    # along a curb hardly any, and none in mown turf.
    soil = np.where(mown[..., None], green * 0.70, rgb(P.SOIL))
    grown = mix(soil, green * 0.86, smooth(-3, 2 + 7 * wild(x, y, where), gap))
    swell = (noise(x, y, 300, 8, 2) - 0.5) * 7 * smooth(0, 60, gap)
    up = swell + 2.2 * smooth(-2, 8, gap)
    bare = np.where((where.bed(x, y) < 0)[..., None], earth(x, y), sand(x, y))
    up = np.where(mown, 0.0, up)
    return np.where(river.bed(y), river.SUNK, up), mix(bare, grown, smooth(-5, 3, gap))


def in_joints(x, y, gap, where, r):
    """Where grass has come up between a path's stones: thick at its edge,
    gone where feet pass, more of it in some places than in others."""
    from PIL import Image, ImageDraw

    from .cobbles import laid
    x0, y0 = int(x.min()) - 2, int(y.min()) - 2
    stone = Image.new("L", (int(x.max()) - x0 + 3, int(y.max()) - y0 + 3))
    pen = ImageDraw.Draw(stone)
    for ring, _ in laid(where):
        mid = ring.mean(0)
        pen.polygon([tuple(p) for p in mid + (ring - mid) * 0.90 - (x0, y0)], fill=1)
    free = np.asarray(stone)[(y - y0).astype(int), (x - x0).astype(int)] == 0
    wild = smooth(0.42, 0.66, noise(x[None], y[None], 90, 12, 3)[0])
    reach = 8 + 22 * wild
    return free & (where.path(x, y) < 0) & (where.square(x, y) > where.layout["square"]["rx"] + 14) & (gap > -reach) & (r.random(len(x)) < 0.75 * np.clip(1 + gap / reach, 0, 1))


def blades(where, window, seed=5):
    """Grass over the window, longer in some tufts than in others, short on
    the infield, the pitch and along a curb, and leaning over the edge of a path."""
    x0, x1, y0, y1 = window
    r = np.random.default_rng(seed)
    n = int((x1 - x0) * (y1 - y0) * 0.46)
    x, y = r.uniform(x0, x1, n).astype(F), r.uniform(y0, y1, n).astype(F)
    gap = edge(x[None], y[None], where)[0]
    mown = where.mown(x, y)
    tuft = noise(x[None], y[None], 44, 9, 3)[0]
    keep = (where.built(x, y) > SHORT) & ((gap > -2.5) | in_joints(x, y, gap, where, r))
    x, y, gap, mown, tuft = (v[keep] for v in (x, y, gap, mown, tuft))
    up, _ = lie(x[None], y[None], where)
    long = kept(x[None], y[None])[0]
    tall = (3.6 + 1.6 * long + (2.4 + 2.6 * long) * smooth(0.36, 0.72, tuft)) * r.uniform(0.65, 1.2, len(x)) * (0.45 + 0.55 * smooth(-9, 6, gap))
    tall = np.where(mown, SHORT, mix(SHORT, tall, wild(x, y, where)))
    color = np.where(mown[:, None], turf(x, y, where), meadow(x[None], y[None])[0]) * (1 - 0.26 * woods(x, where))[:, None]
    px, py, pz = place(x, y, up[0])
    return terrain.grass("meadow", np.stack([px, py], -1), pz, np.maximum(tall, 1.5) / UP, to_linear(np.clip(color * 1.10, 0, 1)), seed)
