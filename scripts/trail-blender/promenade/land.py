"""Prism Promenade's ground: the marble boulevard with its rose runway, mown
lawns, a hedge and the long canal behind it."""
import numpy as np

import kit
import meadow
import water
from camera import GROUND, UNIT
from kinds import LITTLE, PAVING, THING
from marblework import balustrade
from nature import hedge
from noise import mix, rgb, smooth, wave
from paving import flags

from . import palette as P

F = np.float32
LAWN = -0.12                    # the lawns lie this much under the marble
WEST = 1.75                     # where the boulevard begins, past the arch's near pier
CANAL = (3.3, 42.4, 4.05, 4.85)  # its ends, its near and far side
RAIL_ROW = 361                  # the rail along the park's far side
BAND = 0.13


def marble(n=0):
    return kit.hue((P.MARBLE, P.MARBLE_MID, P.MARBLE_LIT)[n % 3], second=P.MARBLE_LIT, mottle=0.10, grain=10, worn=0.40, vary=0.02)


class Park:
    def __init__(self, terrain, layout):
        self.t = terrain
        half = lambda x: float(terrain.road_half(x))
        self.half = half
        self.back = lambda x: half(x) + 0.78
        self.front = lambda x: -half(x) - 1.62
        self.rail_y = GROUND.y_at(RAIL_ROW, LAWN)

    def _masks(self, x, y):
        t = self.t
        n = lambda size, seed, octaves=5, flat=1.0: t.noise(x.shape, size, seed, octaves, flat)
        off = y - t.road_y(x)
        half = t.road_half(x)
        stone = np.minimum(half + 0.78 - off, off + half + 1.62)
        stone = np.minimum(stone, np.where(np.abs(off) < half + BAND, 9, x - WEST))
        canal = np.minimum(np.minimum(x - CANAL[0], CANAL[1] - x), np.minimum(y - CANAL[2], CANAL[3] - y))
        return dict(wide=n(4.4, 601), mid=n(1.0, 602), fine=n(0.24, 603, 4), stone=stone, canal=canal)

    def heights(self):
        x, y = self.t.grid()
        k = self._masks(x, y)
        z = LAWN + (k["wide"] - 0.5) * 0.10 * smooth(0.0, -0.9, np.maximum(k["stone"], k["canal"])) * smooth(self.rail_y, self.rail_y - 1.2, y)
        z = z * (1 - smooth(-0.03, 0.03, k["stone"])) - 0.016 * smooth(-0.03, 0.03, k["stone"])
        z = z * (1 - smooth(-0.02, 0.03, k["canal"])) - 0.55 * smooth(-0.02, 0.03, k["canal"])
        away = np.clip(y - self.rail_y - 0.4, 0, None)
        z -= away * GROUND.sin / GROUND.cos * 0.97
        z += (0.18 * (0.5 + 0.5 * wave(x[0], 604, 9.0)))[None] * smooth(0.3, 2.5, away)
        self.t.z = z.astype(F)

    def colours(self):
        t = self.t
        x, y = t.grid(fine=True)
        k = self._masks(x, y)
        grain = t.noise(x.shape, 0.08, 605, 3, 1.3)
        col = mix(rgb(P.GRASS_LOW), rgb(P.GRASS), smooth(0.30, 0.52, k["mid"] * 0.5 + k["fine"] * 0.5))
        col = mix(col, rgb(P.GRASS_LIT), smooth(0.54, 0.76, k["mid"] * 0.4 + k["fine"] * 0.6) * 0.7)
        # mown in stripes
        col = col * (1 + 0.045 * np.sign(np.sin(x * 2 * np.pi / 1.7 + y * 0.35)))[..., None]
        col = col * (0.86 + 0.28 * grain[..., None])
        bed = smooth(-0.04, 0.02, np.maximum(k["stone"], k["canal"]))
        col = mix(col, rgb(P.VEIN), bed)
        self._paint, self._bare = np.clip(col, 0, 1).astype(F), np.clip(bed, 0, 1)
        return np.dstack([self._paint, np.zeros(x.shape, F)])

    def sow(self):
        meadow.sow(self.t, self._paint, self._bare, self._bare, 560_000, tall=0.62, clumps=(0.02, 0.40))

    def open(self, x, y):
        return float(meadow.painted_at(self.t, self._bare, np.array([x]), np.array([y]))[0]) < 0.1

    # ---- the boulevard
    def pave(self):
        t, x1 = self.t, self.t.x1
        half = self.half
        cream = [kit.hue(c, second=s, mottle=0.13, grain=7, worn=0.35, vary=0) for c, s in ((P.MARBLE, P.MARBLE_LIT), (P.MARBLE_LIT, P.MARBLE), (P.MARBLE, P.MARBLE_MID), (P.MARBLE_MID, P.MARBLE))]
        rose = [kit.hue(c, second=s, mottle=0.13, grain=7, worn=0.35, vary=0) for c, s in ((P.ROSE, P.ROSE_LIT), (P.ROSE_LIT, P.ROSE))]
        flags(t, t.x0, x1, lambda x: -half(x) + BAND / 2, lambda x: half(x) - BAND / 2, 3, 1.5, rose, seed=611)
        flags(t, WEST, x1, lambda x: half(x) + BAND / 2, self.back, 2, 0.95, cream, seed=612)
        flags(t, WEST, x1, lambda x: self.front(x) + 0.16, lambda x: -half(x) - BAND / 2, 4, 0.95, cream, seed=613)
        # its near kerb, a step over the lawn
        flags(t, WEST, x1, self.front, lambda x: self.front(x) + 0.15, 1, 1.1, cream[3:], seed=614, up=0.012, deep=0.17)
        self._bands(x1)

    def _bands(self, x1):
        """The runway's two borders: dark rose, gilt edges, white lozenges."""
        t, dark, inlay = self.t, kit.hue(P.ROSE_DEEP, second="#9a5f4c", mottle=0.1, worn=0.3, vary=0), kit.hue(P.MARBLE_LIT, worn=0, vary=0)
        for side in (-1, 1):
            edge = lambda x, d: float(t.road_y(x)) + side * self.half(x) + d
            s, xs = kit.Shape(f"band{side}"), np.arange(t.x0, x1, 0.30)
            s.use(dark).sheet([[(x, edge(x, d), 0.004) for x in xs] for d in (-BAND / 2, BAND / 2)])
            s.use(kit.hue(P.GOLD, rough=0.4, metal=0.4, worn=0.2, vary=0))
            for d in (-BAND / 2, BAND / 2):
                s.tube([(x, edge(x, d), 0.004) for x in xs], 0.013, 5)
            kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
            q = kit.Shape(f"inlay{side}")
            q.use(inlay)
            for x in np.arange(t.x0, x1, 0.215):
                y = edge(x, 0)
                q.add([(x - 0.062, y, 0.009), (x, y - 0.048, 0.009), (x + 0.062, y, 0.009), (x, y + 0.048, 0.009)], [(0, 1, 2, 3)])
            kit.stand(q.mesh(), (0, 0, 0), index=LITTLE)

    # ---- the park behind
    def hedge_front(self, x):
        """How far off the hedge begins at `x`."""
        return float(self.t.road_y(x)) + self.back(x) + 0.14

    def plant(self, houses):
        """The hedge along the paving, open where a house stands: `houses`
        are the stretches they take, from the west."""
        s, starts = kit.Shape("park-hedge"), [2.9] + [b for _, b in houses]
        for x0, x1 in zip(starts, [a for a, _ in houses] + [self.t.x1]):
            n = max(1, round((x1 - x0) / 1.6))
            for x in np.linspace(x0, x1, n, endpoint=False):
                y = self.hedge_front(x)
                hedge(s, P.HEDGE, x, x + (x1 - x0) / n + 0.02, y, y + 0.34, LAWN + 0.42)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def canal(self):
        x0, x1, y0, y1 = CANAL
        t = self.t
        x, y = t.grid()
        wet = np.minimum(np.minimum(x - x0, x1 - x), np.minimum(y - y0, y1 - y))
        water.pour(t.xs, t.ys, np.where(wet > -0.08, LAWN - 0.10, -2.0), water.depths(np.clip(wet, 0, 1), P.WATER), np.zeros(x.shape, F), nets=(1.6, 5.0), rough=0.08, still=0.35)
        s = kit.Shape("canal-rim")
        for u in np.arange(x0, x1, 1.2):
            for side in (y0 - 0.03, y1 + 0.03):
                s.use(marble(s.rnd.randrange(3))).box((u + 0.6, side, LAWN + 0.015), (1.19, 0.13, 0.12), 0.014)
        for u in (x0 - 0.04, x1 + 0.04):
            s.use(marble(0)).box((u, (y0 + y1) / 2, LAWN + 0.015), (0.14, y1 - y0 + 0.2, 0.12), 0.014)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def rail(self):
        s = kit.Shape("park-rail")
        balustrade(s, -0.8, 0.8, 0, 0, marble)
        for x in (-0.8, 0.8):
            s.use(marble(0)).box((x, 0, 0.19), (0.10, 0.12, 0.40), 0.012)
        mesh, x = s.mesh(), self.t.x0
        while x < self.t.x1:
            kit.stand(mesh, (x, self.rail_y, LAWN - 0.02), (0.62, 0.62, 0.62), index=THING)
            x += 0.992
