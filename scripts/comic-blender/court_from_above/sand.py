"""His court's sand as it looks from above: ripples of every size that part
round whatever lies in their way, a pool sunk in it with a damp lip, and the
marks of a crab that has been up and down here all evening."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth, to_linear
from standing import earth, faces_of

import world_noise as wn
from drifts import Drifts
from lagoon_court.floor import MIDDLE
from raid_lagoon import palette as P

F = np.float32
POOL = (1.50, 1.62)   # how far the water reaches from MIDDLE, across and away
FAR_SIDE = 1.20       # so much further there: up to the claws of whoever looks in, or it is mirrored on dry sand
LEVEL = -0.012        # the water's own height
DEEP, LIP = 0.15, 0.055
ROSE, HONEY, COOL = "#cf9487", "#ecca8c", "#94787f"
LIT = np.array([0.99, 1.13, 1.06], F)  # the sun lies full on it, seen from here: as honey as the wall
STEP, FOOT = 0.21, 0.024  # of a crab: from footprint to footprint, and how large one is


def shore(turn):
    """How far out the water reaches each way, in POOL's numbers: rounded lobes."""
    return 1 + 0.045 * np.sin(2 * turn + 0.5) + 0.050 * np.sin(4 * turn - 1.2) + 0.035 * np.sin(5 * turn + 0.6) + 0.014 * np.sin(9 * turn + 2.0)


def out_of_pool(x, y):
    """0 in its middle, 1 at the water's edge, more outside."""
    u, v = (x - MIDDLE[0]) / POOL[0], (y - MIDDLE[1]) / POOL[1]
    v = np.where(v > 0, v / FAR_SIDE, v)
    return np.hypot(u, v) / shore(np.arctan2(v, u))


# Where the crab went: (across, away) from MIDDLE.
WALKS = (((1.9, 0.8), (2.6, 0.2), (3.4, -0.6), (4.6, -1.0), (6.2, -0.5), (8.5, -1.0)),
         ((-1.9, -0.5), (-2.9, -0.9), (-4.2, -0.5), (-5.9, -1.2), (-8.0, -0.8)),
         ((0.9, 2.0), (1.8, 2.6), (2.4, 3.4), (3.9, 4.1)))


def footprints():
    """Three pricks to each side, step by step."""
    r = np.random.default_rng(7)
    spots = []
    for walk in WALKS:
        p = np.array(walk, float)
        far = np.concatenate([[0], np.cumsum(np.hypot(*(p[1:] - p[:-1]).T))])
        way = [np.polynomial.Polynomial.fit(far, p[:, i], min(4, len(p) - 1)) for i in (0, 1)]
        for s in np.arange(0, far[-1], STEP):
            (dx, dy) = (way[0].deriv()(s), way[1].deriv()(s))
            long = np.hypot(dx, dy)
            for side in (-1, 1):
                for k in range(3):
                    off, on = side * (0.15 + 0.055 * k), (k - 1) * 0.05 + 0.5 * STEP * (side > 0)
                    spots.append((way[0](s) + (dx * on - dy * off) / long + r.normal(0, 0.008), way[1](s) + (dy * on + dx * off) / long + r.normal(0, 0.008), FOOT * r.uniform(0.7, 1.15)))
    return [(MIDDLE[0] + x, MIDDLE[1] + y, q) for x, y, q in spots]


def pricked(x, y):
    """Those footprints on an even grid, 0 to 1."""
    marks = np.zeros(x.shape, F)
    xs, ys = x[0], y[:, 0]
    for cx, cy, q in footprints():
        i, j = (slice(*np.searchsorted(line, (c - 3 * q, c + 3 * q))) for line, c in ((xs, cx), (ys, cy)))
        near = np.exp(-(((x[j, i] - cx) / q) ** 2 + ((y[j, i] - cy) / (1.3 * q)) ** 2))
        marks[j, i] = np.maximum(marks[j, i], near)
    return marks


class Sand(Drifts):
    def round_them(self, x, y):
        """Lines that run across and part round the pool and the heaps, as
        water does round stones."""
        run = y.copy()
        for cx, cy, a, b in [(*MIDDLE, *POOL)] + [(cx, cy, 0.8 * a, 0.8 * b) for cx, cy, a, b, _ in self.heaps]:
            u, v = (x - cx) / a, (y - cy) / b
            run -= (y - cy) * 0.85 / np.maximum(u * u + v * v, 0.9)
        return run

    def waves(self, k):
        """The ripples, 0 to 1, steeper on the side toward us; where they have
        been blown smooth, none."""
        run = self.round_them(k.x, k.y) + 0.30 * k.x * (wn.at(k.x, k.y, 9.0, 541, 2) - 0.5) + 0.9 * (k.mid - 0.5) + 0.16 * (k.fine - 0.5)
        fork = 1.2 * wn.at(k.x / 1.6, k.y, 1.3, 542, 3)
        def train(apart, seed):
            turn = run / apart + fork * 2 + seed
            turn = turn - np.floor(turn)
            return np.where(turn < 0.34, turn / 0.34, (1 - turn) / 0.66) ** 1.25
        wide = smooth(0.40, 0.60, wn.at(k.x / 1.5, k.y, 4.2, 543, 3))
        there = 0.30 + 0.70 * smooth(0.28, 0.50, wn.at(k.x / 1.7, k.y, 2.9, 544, 3))
        return (train(0.27, 0.0) * (1 - wide) * 0.62 + train(0.46, 0.3) * wide) * there

    def parts(self, k):
        """What the heights and the colors are both made of."""
        q = out_of_pool(k.x, k.y)
        heaped = smooth(0.012, 0.06, super().heights(k.x, k.y, k))
        ripple = self.waves(k) * smooth(1.06, 1.42, q + 0.10 * (k.mid - 0.5)) * (1 - 0.72 * heaped)
        return q, heaped, ripple, pricked(k.x, k.y) * smooth(1.05, 1.15, q) * (1 - heaped)

    def heights(self, x, y, lie=None, parts=None):
        k = lie or self.Lie(x, y)
        q, heaped, ripple, marks = parts or self.parts(k)
        z = np.maximum(super().heights(k.x, k.y, k), 0) + 0.028 * ripple + 0.020 * (k.mid - 0.5)
        lip = LIP * np.exp(-(((q - 1.13) / 0.07) ** 2)) * smooth(0.25, 0.70, k.mid)
        up, bed = smooth(0.97, 1.11, q), LEVEL - DEEP * smooth(1.02, 0.30, q)
        z = bed + (z + lip - bed) * up
        return (z - 0.022 * marks + 0.004 * (wn.at(k.x, k.y, 0.035, 545, 2) - 0.5) * smooth(1.10, 1.30, q)).astype(F)

    def colours(self, x, y, lie=None, parts=None):
        k = lie or self.Lie(x, y)
        q, heaped, ripple, marks = parts or self.parts(k)
        colour = mix(rgb(HONEY), rgb(ROSE), smooth(0.30, 0.72, 0.45 * k.wide + 0.30 * k.bank + 0.25 * k.mid + 0.045 * (MIDDLE[1] - k.y)))  # honey toward the sun
        colour = mix(colour, rgb(P.BEACH), 0.60 * smooth(0.35, 0.95, ripple) + 0.40 * heaped)
        hollow = smooth(0.25, 0.02, ripple) * (1 - heaped) * smooth(1.1, 1.5, q)
        colour = mix(colour, rgb(COOL), 0.40 * hollow + 0.55 * marks)
        wet = smooth(1.27, 1.06, q + 0.70 * (k.mid - 0.5) + 0.20 * (k.fine - 0.5))
        colour = mix(colour, rgb("#9c7158"), 0.85 * wet)
        colour = mix(colour, rgb("#d8a57a"), 0.55 * smooth(1.0, 0.80, q))  # under water, where the light gets in
        speck = wn.at(k.x, k.y, 0.030, 546, 2)
        colour = colour * (0.90 + 0.20 * wn.at(k.x, k.y, 0.09, 409, 3) + 0.13 * (speck - 0.5))[..., None]
        colour = mix(colour, rgb("#7d5c58"), 0.40 * smooth(0.82, 0.88, speck))
        return np.clip(colour * LIT, 0, 1).astype(F), np.ones(k.x.shape, F)


def lay(ground, across, away, apart):
    """A sheet of it, its points evenly `apart`."""
    x, y = np.meshgrid(np.arange(*across, apart, dtype=F), np.arange(*away, apart, dtype=F))
    lie = ground.Lie(x, y)
    parts = ground.parts(lie)
    z, (colour, _) = ground.heights(x, y, lie, parts), ground.colours(x, y, lie, parts)
    me = kit.raw_mesh("ground", np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(colour).reshape(-1, 3))
    return kit.stand(me, (0, 0, 0), index=GROUND)
