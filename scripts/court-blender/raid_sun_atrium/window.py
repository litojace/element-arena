"""A round-headed window in old green iron, colored glass in its head: the back
wall's and the side screens'. Placed by its middle, its row and its foot."""
import math

import courtkit  # noqa: F401
import kit
from marblework import arch

from game_view import UP, place

from . import palette as P
from .stone import iron


def tone(k):
    """The k-th color of glass, a little of the noon behind it."""
    return kit.hue(P.STAINED[k % len(P.STAINED)], second="#fff6e0", rough=0.2, mottle=0.06, glow=0.30, worn=0, vary=0)


def panes(s, x, near, z, r, many=5, first=0):
    """The colored glass of a round head, each pane broad enough to name."""
    ring = lambda k, a: (x + k * r * math.cos(a), z + k * r * math.sin(a))
    for k in range(many):
        a0, a1 = (math.pi * (k + e) / many for e in (0.05, 0.95))
        s.use(tone(k + first)).slab([ring(0.36, a0), ring(0.93, a0), ring(0.93, (a0 + a1) / 2), ring(0.93, a1), ring(0.36, a1)], near - 0.030, near - 0.012)


def frame(s, x, row, foot, half, tall, across=3, high=3):
    """The iron: a rim, bars `across` by `high` under the head, a bronze hub.
    Returns where its head sits, for the panes."""
    _, near, low = place(x, row, foot)
    a, w, h = x / 100, half / 100, tall / UP
    outer, inner = arch(a, low, w + 0.05, h + 0.05, 24), arch(a, low, w - 0.015, h - 0.015, 24)
    rim = lambda line, y: [(px, y, pz) for px, pz in line[1:] + line[:1]]
    s.use(iron())
    s.sheet([rim(outer, near - 0.05), rim(inner, near - 0.05), rim(inner, near + 0.05)], smooth=False, both=True)
    for k in range(1, across):
        s.box((a - w + 2 * w * k / across, near - 0.02, low + (h - w) / 2), (0.034, 0.05, h - w), 0.004)
    for k in range(high + 1):
        s.box((a, near - 0.02, low + (h - w) * k / high), (2 * w, 0.05, 0.034), 0.004)
    head = a, near, low + h - w, w
    s.use(kit.hue(P.BRONZE_LIT, second=P.BRONZE, worn=0.3, vary=0, glow=0.12)).slab([(a + 0.30 * w * math.cos(math.pi * k / 14), head[2] + 0.30 * w * math.sin(math.pi * k / 14)) for k in range(15)], near - 0.036, near - 0.010)
    return head


def gleam(s, x, row, half):
    """One still, thin streak across the clear panes: there is glass in them."""
    s.use(kit.hue("#dfe8d8", worn=0, vary=0, mottle=0))
    corner = lambda dx, up: (lambda p: (float(p[0]), float(p[2])))(place(x + dx, row, up))
    y = float(place(x, row, 0)[1]) - 0.01
    for dx, wide in ((-0.45 * half, 4.0), (-0.45 * half + 8, 1.6)):
        s.slab([corner(dx, 10), corner(dx + wide, 10), corner(dx + wide + 22, 52), corner(dx + 22, 52)], y, y + 0.004)


def lancet(s, glass, x, row, foot, half, tall, rows=4):
    """A slim window all of colored glass, one pane over the other."""
    head = frame(s, x, row, foot, half, tall, across=1, high=rows)
    a, near, top, w = head
    low = float(place(x, row, foot)[2])
    for k in range(rows):
        z0, z1 = (low + (top - low) * (k + e) / rows for e in (0.06, 0.94))
        glass.use(tone(k + 1)).box((a, near - 0.02, (z0 + z1) / 2), (1.84 * w, 0.012, z1 - z0), 0.003)
    panes(glass, *head, many=3, first=rows)
