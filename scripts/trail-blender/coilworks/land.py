"""Coilworks' ground, west to east: the street's setts, the depot's roof, the
dark street, the depot's cinders, the works' plates, the yards, the deck."""
import numpy as np

import kit
import meadow
from kinds import PAVING
from kit import hue
from noise import mix, rgb, smooth
from paving import cobbles, flags
from terraces import Terrace, sink

from . import palette as P

F = np.float32
RING_DECK = Terrace(west=43.01, back=3.95, front=-2.67, under=-0.56)
DECK = RING_DECK.west
STREET, ROOF, DARK, WORKS = (-1.0, 7.45), (7.45, 12.45), (12.45, 17.55), (22.55, 27.65)
FAR_EDGE = 4.9   # how far back the paving goes


def tones(kind):
    """Wet stone or steel, in four shades."""
    a, b, c = {"sett": (P.SETT, P.SETT_LIT, P.SETT_DARK), "slab": (P.SLAB, P.SLAB_LIT, P.SLAB_DARK)}[kind]
    return [hue(x, second=y, rough=0.45, mottle=0.18, grain=12, bump=0.3, worn=0.45, vary=0) for x, y in ((a, b), (c, a), (b, a), (a, c))]


class Yard:
    def __init__(self, terrain):
        self.t = terrain

    def heights(self):
        t = self.t
        x, y = t.grid()
        mid, fine = t.noise(x.shape, 1.2, 801), t.noise(x.shape, 0.28, 802, 4)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        paved = np.maximum.reduce([smooth(a - 0.2, a + 0.2, x) * smooth(b + 0.2, b - 0.2, x) for a, b in (STREET, ROOF, DARK, WORKS)])
        z = ((mid - 0.5) * 0.16 + (fine - 0.5) * 0.05) * smooth(0.05, 0.8, gap) * (1 - paved) - 0.02 * paved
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
        paved = np.maximum.reduce([smooth(a - 0.3, a + 0.1, x + (fine - 0.5) * 0.8) * smooth(b + 0.3, b - 0.1, x + (fine - 0.5) * 0.8) for a, b in (STREET, ROOF, DARK, WORKS)]) * (y < FAR_EDGE)
        col = mix(col, rgb(P.JOINT), paved * 0.8) * (0.86 + 0.28 * grain[..., None])
        return np.dstack([np.clip(col, 0, 1), np.zeros(x.shape, F)]).astype(F)

    def open(self, x, y):
        gap = abs(y - float(self.t.road_y(x))) - float(self.t.road_half(x))
        return gap > 0.12 and 17.8 < x < DECK - 0.2 and not WORKS[0] - 0.2 < x < WORKS[1] + 0.2 and y < 2.2

    def pave(self):
        t = self.t
        r = np.random.default_rng(806)
        half, mid = lambda x: float(t.road_half(x)), lambda x: float(t.road_y(x))

        def ragged(a, b):
            return lambda x, y: r.random() < min(1.0, 1.2 * float(min(smooth(a - 0.25, a + 0.5, x) if a > 0 else 1, smooth(b + 0.25, b - 0.5, x))) + 0.02)

        for i, (a, b) in enumerate((STREET, DARK)):
            keep, x0, x1 = ragged(a, b if i else b + 5), max(t.x0, a), b + (0.25 if i else 0)
            cobbles(t, x0, x1 - 0.1, tones("sett"), 811 + i, 0.17, 0.014, 0.025)
            flags(t, x0, x1, lambda x: half(x) + 0.03, lambda x: FAR_EDGE - mid(x), 17, 0.25, tones("sett"), 813 + i, 0.014, 0.0, 0.03, keep)
            flags(t, x0, x1, lambda x: -4.7 - mid(x), lambda x: -half(x) - 0.03, 17, 0.28, tones("sett"), 815 + i, 0.014, 0.0, 0.03, keep)
        # the roof's slabs, and the works' plates, one floor under road and all
        flags(t, *ROOF, lambda x: -4.7 - mid(x), lambda x: 3.9 - mid(x), 14, 0.86, tones("slab"), 817, 0.018, 0.012, 0.03)
        plates = [P.steel(0), P.steel(2), P.steel(1), P.steel(0)]
        flags(t, *WORKS, lambda x: -4.7 - mid(x), lambda x: 4.2 - mid(x), 11, 1.15, plates, 818, 0.016, 0.012, 0.03, ragged(WORKS[0] - 0.2, WORKS[1] + 0.2))
        s = kit.Shape("kerbs")  # a pale kerb each side of the street's setts
        for a, b in ((t.x0, ROOF[0]), (DARK[0], DARK[1])):
            x = a
            while x < b - 0.25:
                for side in (-1, 1):
                    y = mid(x + 0.2) + side * (half(x + 0.2) + 0.02)
                    s.use(tones("slab")[s.rnd.randrange(4)]).box((x + 0.2, y, 0.012), (0.385, 0.075, 0.07), 0.012)
                x += 0.4
        kit.stand(s.mesh(), (0, 0, 0), index=PAVING)

    def litter(self, shapes, placements):
        meadow.drifts(self.t, shapes, placements, self.open, 40, seed=819, rows=((470, 545), (690, 765)), size=(0.4, 0.9))
