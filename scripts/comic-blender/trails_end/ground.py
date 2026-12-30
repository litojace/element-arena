"""Trail's End, where the comic of chapter 1 stands: its ground as heights and
colours at any point of the world. The trail map's own recipe (vale/land.py)
and palette, seen from the road instead of from the air.

The road lies where the old backdrop's lay in the frame (vale-frame.ts
ROAD_TOP, ROAD_BOTTOM), so every figure of the chapter still stands on it.
"""
import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from vale import palette as P

import world_noise as wn

F = np.float32
NEAR_EDGE, FAR_EDGE = 6.2, 11.7   # the road's two sides, away from us
MIDDLE, HALF = (NEAR_EDGE + FAR_EDGE) / 2, (FAR_EDGE - NEAR_EDGE) / 2
VALLEY = 0.045                    # the way (x for each y) the open valley runs, to the Coliseum
END = 120.0                       # past here is the far picture's land
RUTS = (-0.46, 0.34)              # the wheels' tracks across the road, -1 near us to 1


def road_y(x):
    return MIDDLE + 0.10 * np.sin(np.asarray(x) * 0.55 + 0.8)


def path_x(y):
    """The footpath's middle, from the road to the Coliseum's gate."""
    y = np.asarray(y, F)
    fade = smooth(FAR_EDGE - 2, 30, y)
    return VALLEY * y + 1.0 + 1.9 * np.sin((y - 11) * 0.135) * (0.35 + 0.65 * fade) * (1 + 0.012 * y)


def path_half(y):
    return 0.30 + 0.30 * np.exp(-((np.asarray(y) - FAR_EDGE) / 1.1) ** 2)


class Lie:
    """What heights and colours both need, at the same points."""

    def __init__(self, x, y):
        x, y = np.asarray(x, F), np.asarray(y, F)
        n = lambda size, seed, octaves=5: wn.at(x, y, size, seed, octaves)
        self.x, self.y = x, y
        self.wide, self.mid, self.fine = n(4.2, 1), n(1.3, 2), n(0.28, 3, 4)
        self.hill = n(15, 4, 3)
        self.across = (y - road_y(x)) / HALF
        ragged = (self.mid - 0.5) * 0.34 + (self.fine - 0.5) * 0.24
        self.gap = np.abs(y - road_y(x)) - HALF - ragged
        self.trod = np.where(y > MIDDLE, np.abs(x - path_x(y)) - path_half(y) - ragged * 0.5, 9.0)

    def rut(self, wide):
        return sum(np.exp(-(((self.across - r - (self.mid - 0.5) * 0.10) / wide) ** 2)) for r in RUTS)


def heights(x, y, lie=None):
    k = lie or Lie(x, y)
    x, y = k.x, k.y
    clear = smooth(0.15, 2.4, k.gap)
    z = clear * ((k.wide - 0.5) * 0.42 + (k.mid - 0.5) * 0.12)
    # the hills: on both sides of the open valley, higher further back
    side = np.abs(x - VALLEY * y) / np.maximum(y, 1)
    back = np.clip(y - 15, 0, None)
    rise = smooth(0.10, 0.52, side)
    z = z + rise * (0.050 * back) * (0.55 + 0.9 * k.hill)
    # and long low backs across the valley's floor
    z = z + smooth(16, 26, y) * (0.10 * np.sin(y * 0.36 + x * 0.05 + 3 * k.hill) + (k.hill - 0.5) * 0.9 * smooth(16, 50, y)) - smooth(20, 70, y) * 0.10
    z = z + (k.fine - 0.5) * 0.03 * smooth(-0.1, 0.4, k.gap)
    # the path is worn into it, the road lies lower still with a bank each side
    z = z - 0.03 * smooth(0.08, -0.08, k.trod)
    lane = smooth(0.12, -0.08, k.gap)
    bank = np.exp(-(((k.gap - 0.14) / 0.14) ** 2)) * smooth(0.0, 0.3, k.trod)
    return z * (1 - lane) + bank * 0.05 * (0.4 + k.mid) - lane * (0.035 + 0.030 * k.rut(0.05) - 0.012 * (k.fine - 0.5))


def colours(x, y, lie=None):
    """The ground's colour on the screen, and how bare of grass it is."""
    k = lie or Lie(x, y)
    x, y, mid, fine, wide = k.x, k.y, k.mid, k.fine, k.wide
    grain = wn.at(x, y, 0.09, 9, 3)
    lit = np.clip(mid * 0.6 + fine * 0.4, 0, 1)
    col = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.45, 0.72, lit))
    col = mix(col, rgb(P.GRASS_LOW), smooth(0.52, 0.30, mid * 0.5 + wide * 0.5) * 0.75)
    green = smooth(0.50, 0.68, wn.at(x * 0.6, y, 3.4, 12, 4) * 0.6 + k.hill * 0.4)
    col = mix(col, mix(rgb(P.GREEN), rgb(P.GREEN_LIT), fine), green * 0.70)
    col = col * (0.84 + 0.32 * grain[..., None])
    sand = mix(rgb(P.ROAD), rgb(P.ROAD_LIT), smooth(0.85, 0.0, np.abs(k.across) + (mid - 0.5) * 0.7))
    sand = mix(sand, rgb(P.ROAD_RUT), np.clip(k.rut(0.07), 0, 1) * (0.30 + 0.45 * fine))
    # dry cracks of darker earth and dust where feet have scuffed it
    sand = mix(sand, rgb(P.ROAD_LIT) * 1.05, smooth(0.56, 0.74, wn.at(x, y * 2.2, 0.75, 14, 4)) * 0.45)
    sand = sand * (0.85 + 0.18 * fine[..., None] + 0.12 * grain[..., None])
    col = mix(col, rgb(P.SOIL), smooth(0.42, 0.02, np.minimum(k.gap, k.trod + 0.05) + (fine - 0.5) * 0.3) * 0.55)
    col = mix(col, sand, smooth(0.05, -0.05, np.minimum(k.gap, k.trod)))
    bare = smooth(0.12, 0.0, np.minimum(k.gap, k.trod))
    return np.clip(col, 0, 1).astype(F), bare


def grass(x, y, k):
    """Long beside the road and shorter before it, where it stays under the
    feet of whoever stands on it."""
    verge = (k.gap > 0.03) & (k.gap < 0.42) & (k.trod > 0.05)
    return verge, np.where(y < road_y(x), smooth(0.0, 0.9, k.gap) * 0.62 + 0.26, 1.0)
