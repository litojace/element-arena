"""What the toys are built of: boxes, rods, discs and cut-out shapes, all
placed in the game's px: across, down the floor and up."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING

from game_view import DOWN, UP, place

from . import felt as f


class Toy:
    """One thing under construction. `mirror`: about this px across, so a
    thing can be built facing right and stand facing left."""

    def __init__(self, name, mirror=None):
        self.s, self.mirror = kit.Shape(name), mirror

    def x(self, px):
        return px if self.mirror is None else 2 * self.mirror - px

    def use(self, material):
        self.s.use(material)
        return self

    def at(self, x, y, up):
        return tuple(float(v) for v in place(self.x(x), y, up))

    def box(self, x0, x1, y0, y1, up0, up1, round=0.02):
        """From x0 to x1 across, its front on y1, its back on y0."""
        a, b = np.array(self.at(x0, y1, up0)), np.array(self.at(x1, y0, up1))
        self.s.box(tuple((a + b) / 2), tuple(np.abs(b - a)), round)
        return self

    def rod(self, points, r, n=12):
        """`r` in px across, one or one for each point."""
        self.s.tube([self.at(*p) for p in points], [v / 100 for v in r] if hasattr(r, "__len__") else r / 100, n)
        return self

    def disc(self, x, y, up, r, thick=1.5, n=32):
        """A round plate facing us, its face on y."""
        ring = [(math.cos(a), math.sin(a)) for a in np.arange(n) * math.tau / n]
        return self._plate(ring, x, y, up, r, thick, True)

    def front(self, kind, x, y, up, r, thick=1.2):
        """A cut-out shape facing us."""
        p = f.shape(kind)
        return self._plate([(a, -b) for a, b in p], x, y, up, r, thick)

    def _plate(self, outline, x, y, up, r, thick, smooth=False):
        cx, cy, cz = self.at(x, y, up)
        flat = np.array(outline)
        area = (flat[:, 0] * np.roll(flat[:, 1], -1) - np.roll(flat[:, 0], -1) * flat[:, 1]).sum()
        ring = [(cx + a * r / 100, cz + b * r / 100) for a, b in (flat if area > 0 else flat[::-1])]
        self.s.slab(ring, cy, cy + thick / DOWN)
        return self

    def top(self, outline, up, thick=1.2, soft=0.6):
        """A cut-out (a ring of px across and down) lying on something `up` high."""
        ring = np.array([(self.x(a), b) for a, b in outline])
        f.patch(self.s, ring, up, thick, soft=soft)
        return self

    def ball(self, x, y, up, r, squash=(1, 1, 1), n=3):
        self.s.ball(self.at(x, y, up), r / 100, squash, n)
        return self

    def turned(self, profile, x, y, up=0.0, n=28):
        """Turned on a lathe: (radius in px across, px up)."""
        self.s.lathe([(r / 100, h / UP) for r, h in profile], n, self.at(x, y, up))
        return self

    def stand(self, index=THING):
        return kit.stand(self.s.mesh(), (0, 0, 0), index=index)
