"""The deck: lavender marble in slabs with gold seams, its medallion, a plum
rim of moons and stars, the stairs and the landing at their foot."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from floating_stones.stone import hang
from heights import palette as P
from heights.crescent import crescent, star
from heights.props import marble
from kinds import PAVING, THING
from kit import Shape, hue
from paved import stone as slab
from things import gold

RX, RY = 2.40, 2.16   # half the deck's width and depth
FACE = 0.145          # its rim's height
LOW = 0.13            # how far down the landing lies
LANDING = (-3.02, 1.645, 0.90)  # its middle, half its width and depth
STAIRS = (0.90, 0.955, 4)       # half their width at the top and the foot, how many
FOOT = -2.60          # where the last one ends
MEDALLION = (-1.36, 0.50)


def oval(k=1.0, n=160, rx=RX, ry=RY, y=0.0):
    return [(k * rx * math.cos(i * math.tau / n), y + k * ry * math.sin(i * math.tau / n)) for i in range(n + 1)]


def floor():
    """Slabs cut to the round, a gold line in every joint."""
    s = Shape("deck-floor", 3)
    s.use(gold()).sheet([[(x, y, -0.006) for x, y in oval(0.992)], [(0, 0, -0.006)] * 161], smooth=False)
    xs, ys = np.linspace(-RX, RX, 15), np.linspace(-RY, RY, 11)
    gap = 0.007
    r = np.random.default_rng(4)
    for x0, x1 in zip(xs, xs[1:]):
        for j, (y0, y1) in enumerate(zip(ys, ys[1:])):
            cut = clipped([(x0 + gap, y0 + gap), (x1 - gap, y0 + gap), (x1 - gap, y1 - gap), (x0 + gap, y1 - gap)])
            if len(cut) < 3:
                continue
            s.use(hue(*(("#d9cdee", "#cfc2e8", "#e0d6f2")[int(r.integers(3))],), second=P.MARBLE_LIT, mottle=0.12, grain=13, worn=0.25, vary=0.02))
            slab(s, cut, r.uniform(-0.0015, 0.0015), 0.03, 0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def clipped(ring, k=0.985):
    """A ring of points cut to the deck's round (both bulge outwards)."""
    for i in range(72):
        a = i * math.tau / 72
        nx, ny = math.cos(a), math.sin(a)
        reach = k * math.hypot(RX * nx, RY * ny)
        out, m = [], len(ring)
        for q in range(m):
            p0, p1 = ring[q], ring[(q + 1) % m]
            d0, d1 = nx * p0[0] + ny * p0[1] - reach, nx * p1[0] + ny * p1[1] - reach
            if d0 <= 0:
                out.append(p0)
            if d0 * d1 < 0:
                t = d0 / (d0 - d1)
                out.append((p0[0] + t * (p1[0] - p0[0]), p0[1] + t * (p1[1] - p0[1])))
        ring = out
        if len(ring) < 3:
            return []
    return ring


def flat_star(s, x, y, z, r, points=5, inner=0.45):
    ring = [(x + (r if i % 2 == 0 else inner * r) * math.sin(i * math.pi / points), y - (r if i % 2 == 0 else inner * r) * math.cos(i * math.pi / points), z) for i in range(2 * points)]
    s.add([(x, y, z + 0.004)] + ring, [(0, 1 + i, 1 + (i + 1) % len(ring)) for i in range(len(ring))])


def medallion():
    y, r = MEDALLION
    s = Shape("medallion")
    disc = lambda k, z: s.lathe([(r * k, -0.01), (r * k, z - 0.002), (r * k - 0.004, z)], 72, (0, y, 0))
    s.use(gold())
    disc(1.0, 0.004)
    s.use(hue(P.PLUM, second="#7d69c0", mottle=0.10, worn=0.2, vary=0))
    disc(0.965, 0.006)
    s.use(gold())
    disc(0.80, 0.008)
    s.use(marble(0))
    disc(0.77, 0.010)
    s.use(gold())
    flat_star(s, 0, y, 0.012, r * 0.60, 8, 0.52)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def rim():
    s = Shape("deck-rim")
    ring = lambda k, z: [(x, y, z) for x, y in oval(k)]
    s.use(hue(P.PLUM, second="#7d69c0", mottle=0.12, worn=0.3, vary=0)).sheet([ring(0.992, -FACE), ring(0.992, -0.01)])
    band = lambda z0, z1: s.sheet([ring(0.985, z0), ring(1.004, z0), ring(1.008, (z0 + z1) / 2), ring(1.004, z1), ring(0.985, z1)])
    s.use(gold())
    band(-FACE - 0.012, -FACE + 0.012)
    band(-0.026, 0.002)
    lit = hue("#f6cd6a", second="#ffe6a8", rough=0.4, glow=0.12, worn=0.3, vary=0)
    for i in range(1, 30):  # moons and stars by turns, none behind the stairs
        a = math.pi * (1 + i / 30)
        x, y = RX * math.cos(a), RY * math.sin(a)
        if abs(x) < STAIRS[0] + 0.07:
            continue
        s.move((x * 1.0, y * 1.0, -FACE / 2 - 0.006), (0, 0, math.atan2(y / RY ** 2, x / RX ** 2) + math.pi / 2))
        s.use(lit)
        (star if i % 2 else crescent)(s, (0, 0, 0), 0.026, 0.02)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stairs():
    s = Shape("deck-stairs", 2)
    half0, half1, many = STAIRS
    start = -RY + 0.05
    run = (start - FOOT) / many
    for i in range(many):
        top = -LOW * i / many
        half = half0 + (half1 - half0) * (i + 1) / many
        y0, y1 = start - run * (i + 1), start - run * i
        s.use(marble(i % 2)).box((0, (y0 + y1) / 2 + 0.02, top - LOW / 2 - 0.012), (2 * half, run + 0.04, LOW + 0.02), 0.006)
        s.use(gold()).box((0, y0 + 0.001, top - 0.008), (2 * half + 0.004, 0.010, 0.010), 0.003)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def landing():
    y, rx, ry = LANDING
    s = Shape("landing", 5)
    ring = lambda k, z: [(a, b, z - LOW) for a, b in oval(k, 120, rx, ry, y)]
    s.use(marble(0)).sheet([ring(1.0, -0.075), ring(1.0, -0.010), ring(0.992, 0.0)], smooth=False)
    # One level sheet: a step between marble and gold would be inked.
    for outer, inner, made_of in ((0.992, 0.945, marble(0)), (0.945, 0.930, gold()), (0.930, 0.0005, marble(0))):
        s.use(made_of).sheet([ring(outer, 0.0), ring(inner, 0.0)], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    hang("landing-rock", 74, lambda u, v: (u * rx, y + v * ry), 0.8, drop=LOW + 0.075)


def steps_from_the_bridge():
    """The last two stones of the way from the bridge."""
    for i, (x, y, z, r) in enumerate(((-2.57, -2.0, -0.155, 0.24), (-3.03, -2.6, -0.258, 0.255))):
        s = Shape("step-stone", i).use(marble(i)).lathe([(r * 0.97, -0.05), (r, -0.035), (r, -0.006), (r - 0.012, 0.0), (0.01, 0.0)], 48, (x, y, z), close=False)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
        hang(f"step-rock-{i}", 80 + i, lambda u, v, x=x, y=y, r=r: (x + u * r, y + v * r), 0.30, drop=0.05 - z)


def stand(way_up=True):
    floor()
    medallion()
    rim()
    stairs()
    landing()
    if way_up:
        steps_from_the_bridge()
    hang("deck-rock", 73, lambda u, v: (u * RX * 0.97, v * RY * 0.97), 1.15, drop=FACE, taper=0.8)
