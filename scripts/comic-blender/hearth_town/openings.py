"""Doors and windows in a wall of `masonry.py`, in that wall's own plane."""
import math

import trailkit  # noqa: F401
from kit import hue

from . import stuff
from .masonry import arch, ring

BAND = 0.055


def window(s, panes, u, z, half):
    """An arched window, its middle `z` up: stone round it, a leaded frame,
    a sill. Its glass goes to `panes`, a shape of its own."""
    tall, foot = half * 2.35, z - half * 1.2
    ring(s, u, foot, half, tall, BAND, 7, 0.036)
    panes.slab(arch(u, foot, half, tall), 0.012, 0.022)
    s.use(stuff.wood("#6b4630"))
    line = arch(u, foot, half - 0.010, tall - 0.010)
    s.tube([(a, 0.0, b) for a, b in line + line[:1]], 0.013, 6)
    s.box((u, 0.0, foot + tall / 2), (0.016, 0.018, tall), 0.004)
    s.box((u, 0.0, foot + tall * 0.50), (2 * half, 0.018, 0.016), 0.004)
    s.use(stuff.dressed()[0]).box((u, -0.020, foot - 0.022), (2 * half + 0.13, 0.13, 0.044), 0.010)


def planks(s, u, z, half, tall, y, wood, wide=0.075, thick=0.035):
    """Upright boards that fill an arch."""
    n = max(2, round(2 * half / wide))
    spring = z + tall - half
    top = lambda x: spring + math.sqrt(max(0.0, half ** 2 - (x - u) ** 2))
    s.use(wood)
    for i in range(n):
        a, b = (u - half + 2 * half * (i + k) / n for k in (0, 1))
        a, b = a + 0.003, b - 0.003
        heads = [(x, top(x)) for x in (b, (a + b) / 2, a)]
        s.slab([(a, z), (b, z)] + heads, y + 0.004 * (i % 2), y + thick)


def door(s, u, half, tall, wood):
    """A shut arched door of boards, its straps, its pull and its step."""
    ring(s, u, 0.0, half, tall, BAND * 1.25, 9)
    planks(s, u, 0.0, half, tall, 0.012, wood)
    s.use(stuff.iron())
    for z in (0.18, 0.52):
        s.box((u - half * 0.12, 0.002, tall * z + 0.03), (half * 1.5, 0.014, 0.026), 0.004)
    s.use(hue("#e8b63a", rough=0.35, metal=0.5, vary=0)).ball((u + half * 0.62, -0.012, tall * 0.42), 0.020, n=2)
    step(s, u, half)


def step(s, u, half):
    s.use(stuff.dressed()[1]).box((u, -0.09, 0.022), (2 * half + 0.24, 0.24, 0.056), 0.016)
