"""Candlewax Peaks' ground, west to east: the village's paving, the red
canyon's sand, ash, the grove's fallen leaves, and the drop under the Terrace.
What rises behind the road (steps.py, canyon rock here) stands on it."""
import numpy as np

import kit
import meadow
from edges import Stretch, loose
from noise import mix, rgb, smooth, wave
from paving import cobbles, flags
from rocks import butte
from terraces import Terrace, sink

from . import palette as P

F = np.float32
# Where each stretch ends: village, canyon, ash, village, grove, ash, Terrace.
VILLAGES = ((-1.0, 7.35), (22.75, 27.45))
CANYON, GROVE = (7.35, 17.45), (27.45, 32.7)
PAVED, PAVED_FAR = (Stretch(None, 7.35, 721), Stretch(22.75, 27.45, 731)), 3.05  # and how far off it goes
SKY_TERRACE = Terrace(west=43.05, back=3.95, front=-2.67, under=-0.56)
DECK = SKY_TERRACE.west
# The canyon's walls: across, how far off, half their size each way, how tall.
MESAS = ((9.35, 5.9, 1.75, 0.95, 1.40), (12.35, 7.1, 1.0, 0.6, 1.05), (15.2, 6.0, 1.95, 0.95, 1.34))


def stone(n=0):
    return kit.hue((P.STONE, P.STONE_DARK, P.STONE_LIT)[n % 3], second=P.STONE_LIT, mottle=0.18, grain=16, bump=0.4, worn=0.4, vary=0.02)


def within(x, span, soft=0.35):
    return smooth(span[0] - soft, span[0] + soft, x) * smooth(span[1] + soft, span[1] - soft, x)


class Mount:
    def __init__(self, terrain):
        self.t = terrain

    def _wander(self, x, y):
        """x, its borders between the stretches running in tongues, aslant."""
        n = self.t.noise
        return x + (n(x.shape, 0.7, 701, 5) - 0.5) * 1.5 + (n(x.shape, 2.4, 715, 3, 1.6) - 0.5) * 4.2 + (y + 1.0) * 0.22

    @staticmethod
    def _paved(x, y):
        """How far inside the villages' paving a point lies."""
        return np.maximum.reduce([v.depth(x, y) for v in PAVED])

    def heights(self):
        t = self.t
        x, y = t.grid()
        mid, fine = t.noise(x.shape, 1.3, 702), t.noise(x.shape, 0.3, 703, 4)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        paved = smooth(-0.25, 0.15, self._paved(x, y))
        z = ((mid - 0.5) * 0.24 + (fine - 0.5) * 0.05) * smooth(0.05, 0.9, gap) * (1 - paved * (y < 3.2)) - 0.02 * paved
        for cx, cy, a, b, h in MESAS:
            d = np.hypot((x - cx) / a, (y - cy) / b) * (1 + 0.42 * (mid - 0.5) + 0.22 * (fine - 0.5))
            z += h * (0.72 * butte(d) + 0.28 * butte(d * 1.7 + 0.12 * (mid - 0.5)))
        z += np.maximum.reduce([v.drift(x, y, mid) for v in PAVED]) * (y < PAVED_FAR + 0.3)
        z += (0.26 * wave(x[0], 704, 7.0))[None] * smooth(6.7, 8.4, y)
        t.z = sink(SKY_TERRACE, z, x, y, mid).astype(F)

    def colours(self):
        t = self.t
        x, y = t.grid(fine=True)
        mid, fine, grain = t.noise(x.shape, 1.0, 705), t.noise(x.shape, 0.22, 706, 4), t.noise(x.shape, 0.07, 707, 3)
        at = self._wander(x, y)
        drift = t.noise(x.shape, 0.5, 708, 4, 3.5)
        col = mix(rgb(P.ASH), rgb(P.ASH_LIT), smooth(0.42, 0.68, mid * 0.5 + fine * 0.5))
        col = mix(col, rgb(P.ASH_DARK), smooth(0.52, 0.34, mid * 0.6 + fine * 0.4) * 0.6)
        sand = mix(rgb(P.SAND), rgb(P.SAND_LIT), smooth(0.45, 0.62, drift))
        sand = mix(sand, rgb(P.SAND_DARK), smooth(0.50, 0.36, drift * 0.6 + fine * 0.4) * 0.7)
        sand = sand * (1 + 0.05 * np.sin((y + 0.10 * np.sin(x * 2.3) + (mid - 0.5) * 0.7) * 34)[..., None])
        self.sand = within(at, CANYON)
        col = mix(col, sand, self.sand)
        earth = mix(rgb(P.EARTH), rgb(P.EARTH_LIT), smooth(0.4, 0.66, mid * 0.4 + fine * 0.6))
        col = mix(col, earth, within(at, GROVE) * 0.85)
        off = np.abs(y - t.road_y(x)) - t.road_half(x)
        road = smooth(0.10, -0.10, off + (fine - 0.5) * 0.22)
        rut = np.exp(-((np.abs(y - t.road_y(x)) - t.road_half(x) * 0.52) / 0.09) ** 2)
        way = mix(col * 0.5 + rgb(P.ROAD) * 0.5, rgb(P.ROAD), smooth(0.4, 0.6, fine)) * (1 - 0.10 * rut * (0.5 + mid))[..., None]
        col = mix(col, way, road * 0.85)
        paved = smooth(0.0, 0.25, self._paved(x, y) - 0.55 * smooth(0.46, 0.66, t.noise(x.shape, 1.3, 702))) * (y < PAVED_FAR + 0.25)
        col = mix(col, rgb(P.JOINT), paved * 0.75)
        col = col * (0.88 + 0.24 * grain[..., None])
        rock = np.zeros(x.shape, F)
        for cx, cy, a, b, h in MESAS:
            rock = np.maximum(rock, smooth(1.55, 1.15, np.hypot((x - cx) / a, (y - cy) / b) + (mid - 0.5) * 0.5))
        self._bare = np.maximum.reduce([road, paved, rock, 1 - within(x, CANYON, 0.1)])
        return np.dstack([np.clip(col, 0, 1), rock]).astype(F)

    def open(self, x, y):
        """Whether loose things may lie here: off the road and the paving."""
        gap = abs(y - float(self.t.road_y(x))) - float(self.t.road_half(x))
        return gap > 0.12 and x < DECK - 0.1 and self._paved(x, y) < -0.05 and not (y > 3.0 and any(abs(x - m[0]) < m[2] * 1.2 for m in MESAS))

    def pave(self):
        """The villages' stones: cobbles on the road, broad flags beside it,
        wandering out under the sand where a village ends."""
        t = self.t
        rnd = np.random.default_rng(710)
        half = lambda x: float(t.road_half(x))
        tones = [kit.hue(c, second=s, mottle=0.16, grain=12, bump=0.35, worn=0.45, vary=0) for c, s in ((P.STONE, P.STONE_LIT), (P.STONE_DARK, P.STONE), (P.STONE_LIT, P.STONE), ("#a48c98", P.STONE_LIT))]
        for v in PAVED:
            whole, (x0, x1) = v.keeps(rnd), v.reach()
            x0 = max(t.x0, x0 if x0 is not None else t.x0)
            cobbles(t, x0, x1, tones, 711, 0.20, 0.016, 0.03, whole)
            flags(t, x0, x1, lambda x: half(x) + 0.03, lambda x: PAVED_FAR - float(t.road_y(x)), 7, 0.42, tones, 712, 0.016, 0.0, 0.03, whole)
            flags(t, x0, x1, lambda x: -4.9 - float(t.road_y(x)), lambda x: -half(x) - 0.03, 11, 0.48, tones, 713, 0.018, 0.0, 0.03, whole)
            loose(t, v, -4.4, 2.6, tones)

    def litter(self, shapes, placements):
        meadow.drifts(self.t, shapes, placements, self.open, 34, seed=714, rows=((440, 520), (690, 765)), size=(0.5, 1.0))
