"""Snoozaku's bed: a round cushion on the deck, its heap of pillows, and the
gilded crescent over it with two stars on threads."""
import math

import trailkit  # noqa: F401
import kit
from heights import palette as P
from heights.crescent import crescent, star
from heights.pillows import cloth, pillow
from heights.props import glow
from kinds import THING
from kit import Shape, hue
from things import gold

Y, RX, RY, TOP = 0.22, 0.66, 0.60, 0.145
MOON = (0.0, 1.30, 0.72, 0.545)
# Across, back, up, wide, tall, colour, how it leans to a side.
HEAP = (
    (-0.23, 0.92, 0.655, 0.40, 0.30, P.SKY, 0.12), (0.24, 0.92, 0.645, 0.40, 0.30, P.LILAC, -0.14),
    (-0.50, 0.86, 0.455, 0.42, 0.31, P.BUTTER, 0.26), (0.51, 0.86, 0.445, 0.42, 0.31, P.MINT, -0.26),
    (-0.17, 0.80, 0.430, 0.40, 0.30, P.LILAC, 0.06), (0.17, 0.79, 0.425, 0.40, 0.30, P.ROSE, -0.08),
    (-0.63, 0.66, 0.165, 0.36, 0.30, P.ROSE, 0.14), (0.64, 0.66, 0.165, 0.36, 0.30, P.LILAC, -0.18),
    (-0.33, 0.72, 0.255, 0.44, 0.32, P.MINT, -0.05), (0.34, 0.72, 0.255, 0.44, 0.32, P.BUTTER, 0.05), (0.0, 0.69, 0.265, 0.42, 0.30, P.SKY, -0.02),
)


def cushion():
    s = Shape("cushion", 2)
    ring = lambda k, z: [(RX * k * math.cos(i * math.tau / 96), Y + RY * k * math.sin(i * math.tau / 96), z) for i in range(97)]
    side = lambda t: 0.965 + 0.045 * math.sin(math.pi * t)
    s.use(cloth("#8a70c8")).sheet([ring(side(t), 0.004 + (TOP - 0.026) * t) for t in (0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1)])
    dip = lambda k: TOP - 0.018 + 0.026 * (1 - k ** 6) - 0.014 * math.exp(-k * k * 7)
    s.use(cloth("#c9b0e6")).sheet([ring(k, dip(k)) for k in (0.985, 0.97, 0.94, 0.88, 0.78, 0.62, 0.44, 0.24, 0.0005)])
    s.use(gold()).tube(ring(0.992, TOP - 0.020), 0.011, 7)
    s.tube(ring(0.968, 0.012), 0.010, 7)
    for i in range(22):
        a = i * math.tau / 22
        s.ball((RX * 1.012 * math.cos(a), Y + RY * 1.012 * math.sin(a), TOP * 0.48), 0.013, (1, 1, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def heap():
    for i, (x, y, z, wide, tall, colour, lean) in enumerate(HEAP):
        s = Shape(f"nest-pillow-{i}", i)
        pillow(s, (x, Y + y, z), wide, tall, 0.17, colour, (1.32, lean, 0))
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def headboard(lit):
    x, y, z, r = MOON
    s = Shape("headboard")
    s.use(hue("#f6cd6a", second="#ffe6a8", rough=0.4, metal=0.12, glow=0.16 if lit else 0.05, mottle=0.08, worn=0.5, vary=0))
    crescent(s, (x, Y + y, z), r, 0.10, 0.20)
    s.use(gold()).tube([(x - 0.18, Y + y, 0.0), (x - 0.18, Y + y, z - r * 0.86)], 0.035, 12)
    for k, drop, hold in ((0.18, 0.40, 0.93), (0.46, 0.30, 1.03)):
        top = z + r * math.sqrt(1 - k * k) * hold
        s.use(gold()).tube([(x + r * k, Y + y, top), (x + r * k, Y + y, top - drop * r * 1.5)], 0.0035, 5)
        s.use(glow("#ffe9a8", 0.9 if lit else 0.15))
        star(s, (x + r * k, Y + y - 0.01, top - drop * r * 1.5 - 0.055), 0.062, 0.03)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def make(lit):
    cushion()
    heap()
    headboard(lit)
