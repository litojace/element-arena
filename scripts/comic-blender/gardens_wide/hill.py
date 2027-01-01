"""The garden's ground: lawns, the cobbled ways, the pond's hollow, level all
the way to the Lantern Yard (it is our height over it that makes it a hill).
A `ground` for standing.py."""
import trailkit  # noqa: F401
import kit
import numpy as np
from gardens import palette as P
from kinds import LITTLE
from noise import mix, rgb, smooth

import standing
import world_noise as wn
from cobbles import street

from .views import CREST, PANEL, QUAY, STEP, UNIT, spot

F = np.float32
JOINT = ("#4c5a58", "#6a7d64")

# The ways: bends (part of the width, depth) and half their width.
WAYS = ((((0.445, 0.98), (0.43, 1.10), (0.385, 1.30), (0.405, 1.55), (0.425, 1.85), (0.42, 2.15), (0.43, CREST)), 92),
        (((-0.6, 1.0), (1.6, 1.0)), 98),
        (((0.39, 1.24), (0.30, 1.30), (0.22, 1.34)), 60),
        (((0.40, 1.16), (0.56, 1.14), (0.70, 1.20)), 52))
POND = (*spot(0.775, 1.34), 420 * UNIT, 0.17 * STEP)  # its middle, half as wide, half as deep
POND_LEVEL = -0.13
EDGE = QUAY * STEP  # the quay's lip


def off_the_way(x, y):
    """How far each point lies outside the ways, less than 0 on them."""
    best = np.full(np.broadcast(x, y).shape, 1e9, F)
    for bends, half in WAYS:
        points = [spot(*b) for b in bends]
        for (ax, ay), (bx, by) in zip(points, points[1:]):
            dx, dy = bx - ax, by - ay
            t = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
            best = np.minimum(best, np.hypot(x - ax - dx * t, y - ay - dy * t) - half * UNIT)
    return best


def out_of_pond(x, y):
    """1 at its bank, less inside."""
    cx, cy, a, b = POND
    return np.hypot((x - cx) / a, (y - cy) / b) + (wn.at(x, y, 1.2, 631, 3) - 0.5) * 0.10


class Hill:
    class Lie:
        def __init__(self, x, y):
            self.x, self.y = np.asarray(x, F), np.asarray(y, F)
            n = lambda size, seed, octaves=4: wn.at(self.x, self.y, size, seed, octaves)
            self.mid, self.wide, self.fine = n(1.3, 641), n(5.0, 642), n(0.30, 643, 3)
            self.way = off_the_way(self.x, self.y) + (self.mid - 0.5) * 0.16
            self.pond = out_of_pond(self.x, self.y)

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        lawn = smooth(0.0, 0.8, k.way) * smooth(1.0, 1.15, k.pond)
        z = lawn * (0.05 + (k.wide - 0.5) * 0.22 + (k.mid - 0.5) * 0.08) - 0.05 * smooth(0.05, -0.05, k.way)
        z = z - 0.55 * smooth(1.03, 0.90, k.pond)
        return z - 1.6 * smooth(EDGE + 0.45, EDGE + 0.35, k.y)  # it ends at the quay's wall

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        col = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.45, 0.72, k.mid * 0.6 + k.fine * 0.4))
        col = mix(col, rgb(P.GRASS_LOW), smooth(0.55, 0.34, k.mid * 0.4 + k.wide * 0.6) * 0.8)
        col = mix(col, rgb(P.MOSS), smooth(0.35, 0.02, k.way) * 0.35)
        col = mix(col, rgb(P.SOIL), smooth(1.10, 0.98, k.pond) * 0.7)
        col = mix(col, mix(rgb(JOINT[0]), rgb(JOINT[1]), k.fine), smooth(0.02, -0.04, k.way))
        return np.clip(col, 0, 1), np.maximum(smooth(0.10, -0.02, k.way), smooth(1.08, 1.0, k.pond))

    def grass(self, x, y, k):
        return (k.way > 0.02) & (k.way < 0.30), np.clip(0.55 + 0.45 * smooth(0.1, 0.6, k.way), 0, 1)


GROUND = Hill()


def lay(sown=420_000):
    standing.lay_ground(PANEL, (EDGE, CREST * STEP + 1.2), GROUND)
    standing.sow(PANEL, GROUND, count=sown, near=EDGE + 0.6, reach=46.0, seed=33)
    near = lambda x, y: float(off_the_way(np.array([x]), np.array([y]))[0]) < 0.02 and abs(x) < y * 0.66
    street("garden-ways", P.COBBLES, JOINT, near, (-18, 18, EDGE + 0.35, 34.0), size=0.27, index=LITTLE, gap=0.014, joints=False)
    street("garden-way-up", P.COBBLES, JOINT, near, (-14, 4, 34.0, CREST * STEP), size=0.34, seed=4, index=LITTLE, gap=0.018, joints=False)


def petals(spots, seed=644):
    """Fallen blossom: middles (x, y), how far round, how many."""
    r = np.random.default_rng(seed)
    s = kit.Shape("garden-petals", 1)
    tones = [kit.hue(c, worn=0, mottle=0.04) for c in P.CHERRY[1:]]
    for cx, cy, reach, many in spots:
        for _ in range(many):
            x, y = float(r.normal(cx, reach)), float(r.normal(cy, reach * 1.3))
            if y > EDGE + 0.4:
                s.use(tones[int(r.integers(2))]).ball((x, y, float(GROUND.heights([[x]], [[y]])[0, 0]) + 0.06), float(r.uniform(0.018, 0.032)), (1.2, 1.0, 0.3), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
