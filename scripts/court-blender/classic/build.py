"""Building in the game's px: a `Shape` whose boxes, rounds and rods are given
as they are drawn (x across, y down the ground, `up` px higher)."""
import math

import courtkit  # noqa: F401
import kit
from kinds import THING
from kit import TAU, Shape

from game_view import place


UP = 76.0  # drawn px to a unit of height (game_view.py)


def at(x, y, up=0.0):
    return tuple(float(v) for v in place(x, y, up))


class Built(Shape):
    def block(self, x0, x1, back, front, low, high, chamfer=0.008):
        """A box from x0 to x1 that stands from `front` to `back` on the ground."""
        a, b = at(x0, front, low), at(x1, back, high)
        return self.box([(p + q) / 2 for p, q in zip(a, b)], [abs(q - p) for p, q in zip(a, b)], chamfer)

    def round(self, x, y, profile, n=36, smooth=True, close=True):
        """(px out, px up) turned about a spot."""
        return self.lathe([(r / 100, at(0, 0, up)[2]) for r, up in profile], n, at(x, y), smooth, close=close)

    def rod(self, points, r, n=7):
        """A rod through (x, y, up), `r` px thick from its middle."""
        return self.tube([at(*p) for p in points], r / 100, n)

    def ring(self, x, y, up, r, thick, n=34):
        a, b, c = at(x, y, up)
        return self.tube([(a + r / 100 * math.cos(t), b + r / 100 * math.sin(t), c) for t in (i * TAU / n for i in range(n + 1))], thick / 100, 6)

    def done(self, index=THING):
        return kit.stand(self.mesh(), (0, 0, 0), index=index)
