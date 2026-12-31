"""The Lily Bridge's stone rail, near the eye, ivy over it in two places."""
import trailkit  # noqa: F401
import kit
import numpy as np
from gardens import palette as P
from gardens_moon import moonlight
from kinds import THING
from kit import Shape, hue
from maze_lane.hedges import leaves

from .views import EASELS

E = EASELS["rail"]
TOP, UNDER, FOOT = 36, 84, 230  # the cap's front edge, its underside, below the picture
DEEP = 0.12


def stone(n):
    """The bridge's: darker than the walls, moss on what faces up."""
    return hue(("#7d76a6", "#726b9c")[n % 2], second=P.STONE_JOINT, moss="#5f7f62", mossy=0.8, mottle=0.30, grain=16, worn=0.35)


def ivy(middle, wide, drop, seed):
    """Grown over the cap and hanging down its front, thinner to its ends."""
    r = np.random.default_rng(seed)
    u, n = E.px(), 260
    x, y, z = E.at(middle, TOP)
    off = r.normal(0, 0.36, n)
    down = r.random(n) ** 1.5 * np.clip(1.1 - np.abs(off), 0.1, 1) * r.uniform(0.6, 1.2, n)
    over = r.random(n) < 0.30
    places = np.stack([x + off * wide * u, np.where(over, y + r.uniform(0, DEEP * 0.7, n), y - 0.006), np.where(over, z + 0.010, z - down * drop * u)], 1)
    leaves(f"rail-ivy-{seed}", places, np.where(over[:, None], (0.0, -0.3, 1.0), (0.0, -1.0, 0.25)), np.full(n, 30 * u), seed, loose=(-0.004, 0.012))


def block(s, x0, x1, top, foot, deep, seed):
    (a, y, z1), (b, _, z0) = E.at(x0, top), E.at(x1, foot)
    s.use(stone(seed)).box(((a + b) / 2, y + deep / 2 + s.rnd.uniform(0, 0.003), (z0 + z1) / 2), (b - a, deep, z1 - z0), 0.007)


def build(camera, look_only=False):
    s = Shape("bridge-rail", 6)
    for i in range(24):
        x = i * 150 + 62
        block(s, x - 22, x + 22, UNDER - 4, FOOT, DEEP * 0.6, i)
        block(s, x - 30, x + 30, UNDER - 2, UNDER + 12, DEEP * 0.8, i + 1)
    for i in range(-1, 9):
        block(s, i * 450 + 2, i * 450 + 448, TOP, UNDER, DEEP, i)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    ivy(870, 230, 105, 5)
    ivy(2220, 190, 95, 6)
    moonlight(way=(0.42, 0.45, -0.75), strong=1.3, sky_strong=0.72)
    return E.camera
