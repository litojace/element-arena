"""The Spire a long way off: one tapered violet tower on the rock it grew out
of, a cream stair winding up round it, a lit window at each landing, a steep
roof and its flag. Its violet is the game's own (--mode-spire and
--mode-spire-deep)."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from vale import palette as P

TALL, FOOT, HEAD = 2.66, 0.56, 0.21
TURNS, FROM, TO = 3.25, -2.5, 2.34     # the stair: how often round, where it starts, how high it ends
LANDINGS = 6


def radius(z):
    return HEAD + (FOOT - HEAD) * (1 - z / TALL) ** 1.25


def stones():
    return kit.hue("#a98bf0", second="#8d70d8", blocks=(0.16, 0.085, "#5b3fa0", 0.5), mottle=0.14, grain=12, bump=0.35, worn=0.35, vary=0)


def cream():
    return kit.hue("#f3e4c8", second="#d9c3a0", mottle=0.12, worn=0.3, vary=0)


def deep():
    return kit.hue("#6a4cb4", second="#4e3590", mottle=0.18, grain=16, worn=0.3, vary=0)


def stair(s):
    n = 190
    rise = TO / n
    for i in range(n):
        a, z = FROM + TURNS * math.tau * i / n, 0.03 + rise * i
        r = radius(z)
        s.use(cream()).box(((r + 0.055) * math.cos(a), (r + 0.055) * math.sin(a), z), (0.15, TURNS * math.tau * (r + 0.13) / n * 1.05, 0.035), 0.004, (0, 0, a))
        if i % 4 == 0:  # the little brackets that carry it, and its rail's posts
            s.use(deep()).box(((r + 0.03) * math.cos(a), (r + 0.03) * math.sin(a), z - 0.045), (0.10, 0.030, 0.06), 0.006, (0, 0, a))
            s.use(cream()).box(((r + 0.12) * math.cos(a), (r + 0.12) * math.sin(a), z + 0.045), (0.014, 0.014, 0.08), 0.002, (0, 0, a))
    line = [FROM + TURNS * math.tau * k / 260 for k in range(261)]
    s.use(cream()).tube([((radius(TO * k / 260) + 0.12) * math.cos(a), (radius(TO * k / 260) + 0.12) * math.sin(a), 0.03 + TO * k / 260 + 0.085) for k, a in enumerate(line)], 0.010, 6)


def lit_window(s, a, z, size=1.0):
    """An arched window in a cream frame, warm light behind it."""
    r = radius(z)
    out = lambda u, v, d: ((r + d) * math.cos(a) - u * math.sin(a), (r + d) * math.sin(a) + u * math.cos(a), z + v)
    w, h = 0.055 * size, 0.10 * size
    arch = [(-w, 0), (w, 0)] + [(w * math.cos(t), h + w * math.sin(t)) for t in np.linspace(0, math.pi, 9)]
    s.use(kit.painted("spire-window", "#ffd98a", glow=1.6, worn=0, mottle=0.05)).add([out(u, v, 0.012) for u, v in arch], [tuple(range(len(arch)))])
    s.use(cream()).tube([out(u * 1.12, v, 0.016) for u, v in arch[1:] + arch[:1]], 0.016, 6)
    s.box(out(0, -0.015, 0.03), (0.06, w * 2.9, 0.026), 0.005, (0, 0, a))


def tower(seed=1):
    s = kit.Shape("spire", seed)
    s.use(stones()).lathe([(radius(z), z) for z in np.linspace(-0.1, TALL, 26)], 48, close=False)
    for z in (0.02, 0.92, 1.72, TALL - 0.03):  # courses of cream that ring it
        r = radius(max(z, 0))
        s.use(cream()).lathe([(r - 0.01, z - 0.03), (r + 0.025, z - 0.02), (r + 0.03, z + 0.015), (r - 0.01, z + 0.03)], 48, close=False)
    stair(s)
    for k in range(LANDINGS):  # where we see them: each run's end, left and right in turn
        z = 0.34 + k * 0.40
        lit_window(s, -math.pi / 2 + (0.42 if k % 2 else -0.42), z, 1.0 - 0.05 * k)
    # the gallery under the roof
    r = HEAD
    s.use(cream()).lathe([(r, TALL - 0.02), (r + 0.10, TALL + 0.04), (r + 0.11, TALL + 0.07), (r, TALL + 0.075)], 40, close=False)
    for i in range(16):
        a = i * math.tau / 16
        s.box(((r + 0.085) * math.cos(a), (r + 0.085) * math.sin(a), TALL + 0.10), (0.035, 0.05, 0.06), 0.006, (0, 0, a))
    s.use(stones()).lathe([(r * 0.86, TALL + 0.05), (r * 0.84, TALL + 0.26)], 36, close=False)
    for i in range(8):
        a = i * math.tau / 8 + 0.2
        s.use(kit.painted("spire-window", "#ffd98a", glow=1.6, worn=0, mottle=0.05)).box((r * 0.85 * math.cos(a), r * 0.85 * math.sin(a), TALL + 0.17), (0.02, 0.045, 0.10), 0.006, (0, 0, a))
    z = TALL + 0.25
    s.use(deep()).lathe([(r * 1.32, z - 0.02), (r * 1.26, z + 0.02), (r * 0.72, z + 0.22), (r * 0.30, z + 0.44), (0.012, z + 0.62)], 36)
    gold = kit.painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)
    s.use(gold).lathe([(r * 1.34, z - 0.035), (r * 1.36, z - 0.015), (r * 1.30, z + 0.005)], 36, close=False)
    s.tube([(0, 0, z + 0.58), (0, 0, z + 0.92)], 0.013, 7)
    s.ball((0, 0, z + 0.63), 0.032, n=3)
    us = np.linspace(0, 1, 9)
    line = lambda v: [(0.012 + 0.36 * u, -0.02 * math.sin(u * 6), z + 0.91 - 0.03 * u - 0.17 * (v if u < 1 else 0.5) * (1 - 0.45 * u) - 0.01 * math.sin(u * 6)) for u in us]
    s.use(kit.hue("#ffd65b", worn=0.1)).sheet([line(1), line(0.5), line(0)])
    return s.mesh()


def rock(seed=3):
    """The blunt violet rock it grew out of, a few boulders fallen round it."""
    s = kit.Shape("spire-rock", seed)
    r = s.rnd
    s.use(kit.hue("#8a77b4", second="#66548f", moss=P.GREEN, mossy=0.5, mottle=0.24, grain=9, bump=0.8, worn=0.3))
    for x, y, q, up in ((0, 0.1, 0.95, 0.40), (-0.72, 0.0, 0.52, 0.34), (0.74, 0.05, 0.56, 0.36), (-0.32, -0.42, 0.50, 0.30), (0.40, -0.42, 0.48, 0.28)):
        s.ball((x, y, -0.05), q, (1.0, 0.9, up / q + 0.15), 4, 0.42)
    for i in range(16):
        a = r.uniform(math.pi, math.tau)
        d = r.uniform(1.15, 1.7)
        s.ball((d * math.cos(a), d * 0.6 * math.sin(a), 0), r.uniform(0.05, 0.13), (1.2, 1, 0.8), 2, 0.4)
    return s.mesh()
