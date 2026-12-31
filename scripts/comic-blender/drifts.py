"""Sand lying on something else: heaps and banks of it over a paved floor, a
film between the stones. The Flats' own sand (tidal_flats.py)."""
import trailkit  # noqa: F401
import numpy as np
from noise import smooth

from tidal_flats import Flats

UNDER = -0.022  # how far below the stones' tops the sand lies between them


def inside(outline, x, y):
    """How far each point lies inside a closed outline (below 0: outside)."""
    x, y = np.asarray(x, np.float32), np.asarray(y, np.float32)
    near, within = np.full(x.shape, 1e9, np.float32), np.zeros(x.shape, bool)
    for (ax, ay), (bx, by) in zip(outline, outline[1:] + outline[:1]):
        dx, dy = bx - ax, by - ay
        u = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        near = np.minimum(near, np.hypot(x - ax - u * dx, y - ay - u * dy))
        if ay != by:
            within ^= ((ay > y) != (by > y)) & (x < dx * (y - ay) / dy + ax)
    return np.where(within, near, -near)


def rounded(points, times=3):
    """A closed outline with its corners cut off, again and again."""
    for _ in range(times):
        points = [q for (ax, ay), (bx, by) in zip(points, points[1:] + points[:1])
                  for q in ((ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25), (ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75))]
    return points


class Drifts(Flats):
    """`heaps`: (x, y, half as wide, half as deep, how high). `bank`: an
    outline, how high it is, how wide its slope is. `bare`: a round of floor (x, y,
    radius) kept clear."""

    def __init__(self, heaps=(), bank=None, bare=None, seed=0, **how):
        super().__init__(heaps=heaps, seed=seed, **how)
        self.bank, self.bare = bank, bare

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        blown = smooth(0.60, 0.74, k.mid * 0.6 + k.wide * 0.4)  # over the stones, here and there
        if self.bare:
            cx, cy, r = self.bare
            blown = blown * smooth(r * 0.92, r * 1.25, np.hypot(k.x - cx, k.y - cy))
        z = UNDER + 0.026 * blown
        for cx, cy, a, b, h in self.heaps:
            d = np.hypot((k.x - cx) / a, (k.y - cy) / b) + (k.mid - 0.5) * 0.30
            z = np.maximum(z, UNDER + h * smooth(1.0, 0.05, d) ** 0.85)
        if self.bank:
            outline, h, slope = self.bank
            deep = inside(outline, k.x, k.y) + (k.mid - 0.5) * 0.22
            z = np.maximum(z, UNDER + h * smooth(-0.05, slope, deep) + 0.012 * self.ripple(k) * smooth(0.1, 0.5, deep))
        return (z + (k.fine - 0.5) * 0.008).astype(np.float32)
