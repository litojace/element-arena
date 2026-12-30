"""The Vale's meadow away from its road, as heights and colours at any point
of the world: Trail's End's golden grass and hills (trails_end/ground.py) with
a level strip near us for the cast, and whatever a place wears bare in it."""
import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from vale import palette as P

import world_noise as wn

F = np.float32


class MeadowLie:
    def __init__(self, x, y, seed):
        x, y = np.asarray(x, F), np.asarray(y, F)
        n = lambda size, k, octaves=5: wn.at(x + seed * 7.3, y, size, k, octaves)
        self.x, self.y = x, y
        self.wide, self.mid, self.fine, self.hill = n(4.2, 1), n(1.3, 2), n(0.28, 3, 4), n(15, 4, 3)
        self.ragged = (self.mid - 0.5) * 0.34 + (self.fine - 0.5) * 0.24


class Meadow:
    """`worn(x, y)` is how far each point lies outside the bare ground, less
    than 0 on it. `level` is how far away the ground stays flat; `valley` the
    way (x for each y) between the hills, `hills` how high they rise."""

    def __init__(self, worn=None, level=12.0, valley=0.045, hills=1.0, seed=0, ragged=1.0, sand=(P.ROAD, P.ROAD_LIT)):
        self.worn, self.level, self.valley, self.hills = worn, level, valley, hills
        self.seed, self.ragged, self.sand = seed, ragged, sand

    def Lie(self, x, y):  # noqa: N802 (a ground's noise goes by this name)
        k = MeadowLie(x, y, self.seed)
        k.gap = self.worn(k.x, k.y) - k.ragged * self.ragged if self.worn else np.full_like(k.x, 9.0)
        return k

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        x, y = k.x, k.y
        rough = 0.30 + 0.70 * smooth(self.level - 1.5, self.level + 3, y)
        z = smooth(0.1, 1.6, k.gap) * rough * ((k.wide - 0.5) * 0.34 + (k.mid - 0.5) * 0.10)
        side = np.abs(x - self.valley * y) / np.maximum(y, 1)
        z = z + self.hills * smooth(0.10, 0.52, side) * 0.050 * np.clip(y - self.level - 3, 0, None) * (0.55 + 0.9 * k.hill)
        z = z + smooth(16, 26, y) * (0.10 * np.sin(y * 0.36 + x * 0.05 + 3 * k.hill) + (k.hill - 0.5) * 0.9 * smooth(16, 50, y)) - smooth(20, 70, y) * 0.10
        lane = smooth(0.10, -0.10, k.gap)
        return z * (1 - lane) + (k.fine - 0.5) * 0.02 - 0.025 * lane

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        x, y, mid, fine, wide = k.x, k.y, k.mid, k.fine, k.wide
        grain = wn.at(x, y, 0.09, 9, 3)
        col = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.45, 0.72, np.clip(mid * 0.6 + fine * 0.4, 0, 1)))
        col = mix(col, rgb(P.GRASS_LOW), smooth(0.52, 0.30, mid * 0.5 + wide * 0.5) * 0.75)
        green = smooth(0.50, 0.68, wn.at(x * 0.6 + self.seed * 5, y, 3.4, 12, 4) * 0.6 + k.hill * 0.4)
        col = mix(col, mix(rgb(P.GREEN), rgb(P.GREEN_LIT), fine), green * 0.70)
        col = col * (0.84 + 0.32 * grain[..., None])
        sand = mix(rgb(self.sand[0]), rgb(self.sand[1]), smooth(0.0, -1.2, k.gap + (mid - 0.5) * 0.7))
        sand = mix(sand, rgb(self.sand[1]) * 1.05, smooth(0.56, 0.74, wn.at(x, y * 2.2, 0.75, 14, 4)) * 0.45)
        sand = sand * (0.85 + 0.18 * fine[..., None] + 0.12 * grain[..., None])
        col = mix(col, rgb(P.SOIL), smooth(0.42, 0.02, k.gap + (fine - 0.5) * 0.3) * 0.55)
        col = mix(col, sand, smooth(0.05, -0.05, k.gap))
        return np.clip(col, 0, 1).astype(F), smooth(0.12, 0.0, k.gap)

    def grass(self, x, y, k):
        """Thick along the bare ground's edge; short where feet stand."""
        verge = (k.gap > 0.03) & (k.gap < 0.42)
        return verge, 0.42 + 0.58 * smooth(self.level - 3, self.level + 2, k.y)
