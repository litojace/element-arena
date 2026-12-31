"""Where things grow: fringes of grass along every edge of the turf, reeds and
cattails behind the ponds, on the bank and out on the lake's mud."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS

from . import blades, plants
from . import palette as P
from .land import BACK, F, LAKE, SHORE, SQUASH, VERGE, from_pond, islets, level, noise, on, outside, ponds

# Low blades in the open catch the sun down to their feet: dark ones look like dirt.
LIGHT = 0.95, 1.06, 1.16, 1.28


def _heights(x, y):
    return level(np.asarray(x, F)[None], np.asarray(y, F)[None])[0]


def pond_fringe(hazards):
    """Grass bends over the bare earth all round a pond, and stands on its far
    side. On the near side it stays short: it never hides the pond's edge."""
    r = np.random.default_rng(301)
    for k, (a, b, big) in enumerate(ponds(hazards)):
        n = 1500
        t, far = r.uniform(0, math.tau, n), r.random(n)
        # In clumps, with gaps where feet have been.
        clump = noise(np.cos(t) * 260 + 900 * k, np.sin(t) * 260 * SQUASH, 60, 90, 2)
        ragged = 15 + 12 * noise(np.cos(t) * 300, np.sin(t) * 300 + 700 * k, 40, 91, 2)
        d = big + ragged + 24 * far ** 1.6
        keep = clump + 0.25 * r.random(n) > 0.50
        t, d = t[keep], d[keep]
        x, y = a + np.cos(t) * d, b + np.sin(t) * d
        tall = np.where(np.sin(t) > 0.25, 5.5, 10.5) * r.uniform(0.7, 1.2, len(t))
        blades.grass(f"fringe-{k}", x, y, np.zeros(len(t)), tall, P.GRASS, 302 + k, 0.9, 2.3, LIGHT)


def reed_bed(name, spots, tall, seed, many=34, wide=2.3):
    """Clumps of reeds at game px (x, y, up), leaning one way as reeds do."""
    r = np.random.default_rng(seed)
    x, y, up = (np.repeat(np.array(v, F), many) for v in zip(*spots))
    n = len(x)
    blades.grass(name, x + r.normal(0, 9, n), y + r.normal(0, 3.6, n), up, tall * r.uniform(0.55, 1.1, n), P.REED, seed, 0.5, wide)


def cattails(spots, big=1.0, seed=1):
    made = [plants.cattail(k) for k in range(1, 5)]
    for k, (x, y, up) in enumerate(spots):
        a, b, c = x / 100, -y / (100 * SQUASH), up / 76
        kit.stand(made[(k + seed) % 4], (a, b, c - 0.02), big * (0.86 + 0.28 * ((k * 0.618) % 1)), 0.7 * k, GRASS)


def pond_reeds(hazards):
    """Reeds stand behind each pond, on its far rim, where they hide no water
    and no one's feet; the pond mirrors them."""
    for k, (a, b, big) in enumerate(ponds(hazards)):
        spots = [(a + math.cos(t) * (big + 13 + 5 * (i % 2)), b - math.sin(t) * (big + 13 + 5 * (i % 2)), 0.0)
                 for i, t in enumerate(np.radians((152, 141, 133, 74, 62, 53, 44, 24) if k % 2 == 0 else (148, 128, 118, 109, 60, 38, 27)))]
        reed_bed(f"pond-reeds-{k}", spots, 25, 311 + k, 26, 2.0)
        cattails(spots[1::2], 0.56, k)


def bank_growth():
    """The bank behind the court: tall grass along its lip and all over it, reeds, ferns."""
    r = np.random.default_rng(321)
    n = 9000
    x, y = r.uniform(-830, 2430, n), BACK - 5 - 78 * r.random(n) ** 1.3
    keep = noise(x, y, 70, 92, 3) + 0.16 * r.random(n) > 0.47
    x, y = x[keep], y[keep]
    up = _heights(x, y)
    keep = up > VERGE * 0.5
    x, y, up = x[keep], y[keep], up[keep]
    blades.grass("verge", x, y, up, 13 * r.uniform(0.6, 1.3, len(x)), P.GRASS, 322, 0.6, 1.9)
    spots = [(float(v), float(r.uniform(SHORE - 8, SHORE + 14)), 0.0) for v in r.uniform(-820, 2420, 120)]
    spots = [(a, b, float(_heights([a], [b])[0])) for a, b, _ in spots if noise([[a]], [[b]], 150, 93, 2)[0, 0] > 0.47]
    reed_bed("bank-reeds", spots, 42, 323, 30, 2.6)
    cattails(spots[::3], 0.95, 2)
    for k, v in enumerate(r.uniform(-780, 2380, 30)):
        plants.fern(f"fern-{k}", on(float(v), float(r.uniform(-32, 2))), float(r.uniform(0.20, 0.32)), 330 + k)


def shore_grass():
    """Tufts along the meadow's own edge over the lake."""
    r = np.random.default_rng(341)
    n = 26000
    x, y = r.uniform(-30, 1630, n), r.uniform(BACK, 930, n)
    off = outside(x[None], y[None])[0]
    keep = (off < -1.5) & (off > -15) & (noise(x, y, 46, 94, 2) + 0.2 * r.random(n) > 0.50)
    x, y, off = x[keep], y[keep], off[keep]
    blades.grass("shore", x, y, np.zeros(len(x)), np.where(off > -7, 9.5, 6.5) * r.uniform(0.7, 1.2, len(x)), P.GRASS, 342, 0.9, 2.3, LIGHT)


def tussocks(hazards, surface):
    """Low tufts here and there in the open turf: never more than a hand high."""
    r = np.random.default_rng(351)
    x, y = r.uniform(20, 1580, 66).astype(F), r.uniform(34, 890, 66).astype(F)
    # Where a pond lies they are sunk out of sight, not left out: the others
    # stay blade for blade the same on the bare floor and on the match's.
    up = np.where(from_pond(x, y, hazards) < 50, -60.0, surface(x, y)) if hazards else surface(x, y)
    x, y, up = (np.repeat(v, 9) for v in (x, y, up))
    n = len(x)
    blades.grass("tussocks", x + r.normal(0, 3.6, n), y + r.normal(0, 1.6, n), up, 7.5 * r.uniform(0.6, 1.2, n), P.GRASS, 352, 0.95, 2.4, LIGHT)


def islet_reeds():
    """Reed beds on the mud out in the lake, and in the shallows round it."""
    r = np.random.default_rng(361)
    n = 7000
    x, y = r.uniform(-820, 2420, n), np.where(r.random(n) < 0.24, r.uniform(-400, -120, n), r.uniform(30, 1640, n))
    mud = islets(x[None], y[None])[0]
    wet = np.where(y < BACK, 999, outside(x[None], y[None])[0])
    keep = (mud > 0.10) & (mud + 0.7 * r.random(n) > 0.45) & (wet > 40)
    spots = [(float(a), float(b), float(max(LAKE - 2, h))) for a, b, h in zip(x[keep], y[keep], _heights(x[keep], y[keep]))]
    reed_bed("islet-reeds", spots, 46, 362, 15, 2.8)
    cattails(spots[::7], 1.0, 3)
