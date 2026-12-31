"""Coilworks' ground, west to east: the street's setts, the depot's roof, the
dark street, the depot's cinders, the works' plates, the yards, the deck."""
import numpy as np

import kit
import meadow
from edges import Stretch, loose
from kinds import PAVING
from kit import hue
from noise import mix, rgb, smooth
from paving import cobbles, flags, quoins
from terraces import Terrace, sink

from . import palette as P

F = np.float32
RING_DECK = Terrace(west=43.01, back=3.95, front=-2.67, under=-0.56)
DECK = RING_DECK.west
STREET, ROOF, DARK, WORKS = (-1.0, 7.45), (7.45, 12.45), (12.45, 17.55), (22.55, 27.65)
FAR_EDGE = 4.9   # how far back the paving goes
# The setts run on under the roof's two edges; what ends in the cinders wanders.
PAVED = (Stretch(None, DARK[1], 821), Stretch(*WORKS, 831, 0.34))


def tones(kind):
    """Wet stone or steel, in four shades."""
    a, b, c = {"sett": (P.SETT, P.SETT_LIT, P.SETT_DARK), "slab": (P.SLAB, P.SLAB_LIT, P.SLAB_DARK)}[kind]
    return [hue(x, second=y, rough=0.45, mottle=0.18, grain=12, bump=0.3, worn=0.45, vary=0) for x, y in ((a, b), (c, a), (b, a), (a, c))]


class Yard:
    def __init__(self, terrain):
        self.t = terrain

    @staticmethod
    def _paved(x, y):
        """How far inside the paving a point lies."""
        return np.maximum.reduce([v.depth(x, y) for v in PAVED])

    def heights(self):
        t = self.t
        x, y = t.grid()
        mid, fine = t.noise(x.shape, 1.2, 801), t.noise(x.shape, 0.28, 802, 4)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        paved = smooth(-0.25, 0.15, self._paved(x, y))
        z = ((mid - 0.5) * 0.16 + (fine - 0.5) * 0.05) * smooth(0.05, 0.8, gap) * (1 - paved) - 0.02 * paved
        z += np.maximum.reduce([v.drift(x, y, mid) for v in PAVED]) * (y < FAR_EDGE)
        t.z = sink(RING_DECK, z, x, y, mid).astype(F)

    def colours(self):
        t = self.t
        x, y = t.grid(fine=True)
        mid, fine, grain = t.noise(x.shape, 0.9, 803), t.noise(x.shape, 0.2, 804, 4), t.noise(x.shape, 0.06, 805, 3)
        col = mix(rgb(P.CINDER), rgb(P.CINDER_LIT), smooth(0.45, 0.68, mid * 0.5 + fine * 0.5))
        col = mix(col, rgb(P.CINDER_DARK), smooth(0.50, 0.34, mid * 0.6 + fine * 0.4) * 0.8)
        off = np.abs(y - t.road_y(x)) - t.road_half(x)
        road = smooth(0.10, -0.10, off + (fine - 0.5) * 0.24)
        rut = np.exp(-((np.abs(y - t.road_y(x)) - t.road_half(x) * 0.52) / 0.08) ** 2)
        way = rgb(P.ROAD) * (0.86 + 0.26 * fine[..., None]) * (1 - 0.18 * rut)[..., None]
        col = mix(col, way, road * 0.85)
        paved = smooth(0.0, 0.25, self._paved(x, y) - 0.55 * smooth(0.46, 0.66, t.noise(x.shape, 1.2, 801))) * (y < FAR_EDGE)
        col = mix(col, rgb(P.JOINT), paved * 0.8) * (0.86 + 0.28 * grain[..., None])
        return np.dstack([np.clip(col, 0, 1), np.zeros(x.shape, F)]).astype(F)

    def open(self, x, y):
        gap = abs(y - float(self.t.road_y(x))) - float(self.t.road_half(x))
        return gap > 0.12 and x < DECK - 0.2 and self._paved(x, y) < -0.05 and y < 2.2

    def pave(self):
        t = self.t
        r = np.random.default_rng(806)
        half, mid = lambda x: float(t.road_half(x)), lambda x: float(t.road_y(x))
        street, works = PAVED
        for i, (a, b) in enumerate((STREET, DARK)):
            keep, x0, x1 = street.keeps(r) if i else None, max(t.x0, a), street.reach()[1] if i else b
            cobbles(t, x0, x1, tones("sett"), 811 + i, 0.17, 0.014, 0.025, keep)
            flags(t, x0, x1, lambda x: half(x) + 0.03, lambda x: FAR_EDGE - mid(x), 17, 0.25, tones("sett"), 813 + i, 0.014, 0.0, 0.03, keep)
            flags(t, x0, x1, lambda x: -4.7 - mid(x), lambda x: -half(x) - 0.03, 17, 0.28, tones("sett"), 815 + i, 0.014, 0.0, 0.03, keep)
        loose(t, street, -4.4, 2.4, tones("sett"), 40, 0.20)
        # the roof's slabs, and the works' plates, one floor under road and all
        flags(t, *ROOF, lambda x: -4.7 - mid(x), lambda x: 3.9 - mid(x), 14, 0.86, tones("slab"), 817, 0.018, 0.012, 0.03)
        for x, side in zip(ROOF, (-1, 1)):
            quoins(t, x, side, -4.7, 3.9, 16, tones("slab")[1:3])
        plates = [P.steel(0), P.steel(2), P.steel(1), P.steel(0)]
        flags(t, *works.reach(), lambda x: -4.7 - mid(x), lambda x: 4.2 - mid(x), 11, 1.15, plates, 818, 0.016, 0.012, 0.03, works.keeps(r))
        loose(t, works, -4.4, 2.4, plates, 14, 0.34)
        s = kit.Shape("kerbs")  # a pale kerb each side of the street's setts
        for a, b in ((t.x0, ROOF[0]), DARK):
            x = a
            while x < b - 0.25:
                for side in (-1, 1):
                    y = mid(x + 0.2) + side * (half(x + 0.2) + 0.02)
                    s.use(tones("slab")[s.rnd.randrange(4)]).box((x + 0.2, y, 0.012), (0.385, 0.075, 0.07), 0.012)
                x += 0.4
        kit.stand(s.mesh(), (0, 0, 0), index=PAVING)

    def litter(self, shapes, placements):
        meadow.drifts(self.t, shapes, placements, self.open, 40, seed=819, rows=((470, 545), (690, 765)), size=(0.4, 0.9))
