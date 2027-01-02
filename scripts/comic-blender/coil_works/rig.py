"""What a stage hangs on: lattice posts, a lamp bar, its lamps, the screen's
bars of light."""
import math

import trailkit  # noqa: F401
from coilworks import palette as P
from kit import hue


def post(s, x, y, z0, z1, wide):
    """Four thin tubes and the lattice between the front two."""
    r = wide * 0.13
    s.use(P.steel(1))
    for u in (-1, 1):
        for v in (0, 1):
            s.tube([(x + u * wide / 2, y + v * wide, z0), (x + u * wide / 2, y + v * wide, z1)], r, 8)
    n = max(3, round((z1 - z0) / (wide * 1.25)))
    s.tube([(x + (1 if i % 2 else -1) * wide / 2, y, z0 + (z1 - z0) * i / n) for i in range(n + 1)], r * 0.7, 6)
    s.use(P.steel(2)).box((x, y + wide / 2, z0 + wide * 0.12), (wide * 1.7, wide * 1.7, wide * 0.24), wide * 0.06)


def bar(s, half, y, z, thick):
    s.use(P.steel(1)).box((0, y, z), (2 * half, thick * 0.6, thick), thick * 0.12)
    s.use(P.steel(2))
    for i in range(13):
        s.box(((i - 6) * half / 6.4, y - thick * 0.32, z), (thick * 0.30, thick * 0.12, thick * 1.12), thick * 0.03)


def lamp(s, x, y, z, r, colour):
    """A can lamp hanging at (x, y, z), its bulb below."""
    s.use(P.iron()).lathe([(r * 0.5, r * 2.6), (r * 0.95, r * 2.3), (r * 1.05, r * 0.9), (r * 1.35, r * 0.2)], 18, (x, y, z), close=False)
    s.use(P.lit(colour, 1.15)).ball((x, y, z + r * 0.25), r, n=3)


def heights(n=26):
    """The music the bars show, each 0 to 1 (coilworks-stage.ts, equalizer)."""
    return [0.25 + 0.75 * abs(math.sin(k * 1.9) * math.cos(k * 0.63)) for k in range(n)]


def bars(s, x0, wide, y, foot, tall, colours):
    """`colours`: a bar's material from how far along it is, 0 to 1."""
    each = heights()
    n = len(each)
    for k, h in enumerate(each):
        s.use(colours(k / (n - 1))).box((x0 + wide * (k + 0.31) / n, y, foot + tall * h / 2), (wide / n * 0.62, 0.02, tall * h), 0.006)


def music(t):
    """Blue in the west to gold in the east."""
    west, east = (0x5F, 0x9A, 0xFF), (0xFF, 0xBE, 0x3C)
    step = round(t * 8) / 8
    return P.lit("#%02x%02x%02x" % tuple(round(a + (b - a) * step) for a, b in zip(west, east)), 0.85)


def hushed(_t):
    return hue("#1f2748", mottle=0.05, worn=0, vary=0)
