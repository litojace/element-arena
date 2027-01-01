"""Straw, blade by blade: the roof, the window's hood, the torch's basket."""
import comickit  # noqa: F401
from mathutils import Vector

from . import palette as P

TONES = 6


def blade(s, foot, tip, wide, over, tone=None):
    """A flat straw from `foot` to `tip`, folded a little toward `over`."""
    foot, tip, over = Vector(foot), Vector(tip), Vector(over)
    side = (tip - foot).cross(over).normalized() * (wide / 2)
    mid = (foot + tip) / 2
    s.use(P.straw(s.rnd.randrange(TONES) if tone is None else tone))
    s.sheet([[foot - side, foot + over * wide * 0.25, foot + side], [mid - side, mid + over * wide * 0.3, mid + side], [tip - side * 0.45, tip, tip + side * 0.45]], both=True)


def fringe(s, x0, x1, top, long, y, step, wide=5.0, thick=3):
    """Straw ends that hang from a hood's edge, in drawing units on the wall:
    from x0 to x1, `top` their upper end, `long` from least to most."""
    x = x0
    while x < x1:
        for k in range(thick):
            down = s.rnd.uniform(*long) * (1 - 0.12 * k)
            u = x + s.rnd.uniform(-step, step)
            u = min(max(u, x0 + wide / 2), x1 - wide / 2)
            blade(s, (u, y - k * 1.2, top), (u + s.rnd.uniform(-4, 4), y - k * 1.2 - 2, top - down), wide, (0, -1, 0))
        x += step
