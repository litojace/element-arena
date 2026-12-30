"""The Nest: Snoozaku's marble deck on the last stone, wide steps up through
its balustrade, and the great heap of pillows under a gilded crescent."""
import math

from kit import Shape, hue
from things import gold

from . import palette as P
from .crescent import crescent, star
from .pillows import pillow
from .props import glow, marble

HALF, DEEP, HIGH = 2.12, 1.10, 0.42   # the deck: half its width, its depth, its height
FLIGHT, STEPS = 0.62, 5               # half the steps' width at the top, how many

# The heap: across, back, up, wide, thick, colour, lean.
HEAP = (
    (-1.02, 0.62, 0.20, 0.86, 0.44, P.BUTTER, 0.10), (-0.36, 0.52, 0.22, 0.90, 0.48, P.MINT, -0.04), (0.38, 0.52, 0.22, 0.94, 0.48, P.LILAC, 0.05), (1.04, 0.62, 0.20, 0.82, 0.44, P.SKY, -0.12),
    (-0.74, 0.72, 0.60, 0.88, 0.46, P.LILAC, 0.09), (0.02, 0.62, 0.64, 0.92, 0.50, P.ROSE, -0.03), (0.78, 0.72, 0.60, 0.88, 0.46, P.BUTTER, -0.10),
    (0.06, 0.74, 1.05, 0.80, 0.46, P.SKY, 0.05),
)


def balustrade(s, x0, x1, y, z):
    s.use(marble(0)).box(((x0 + x1) / 2, y, z + 0.30), (x1 - x0, 0.10, 0.05), 0.012)
    s.use(marble(1)).box(((x0 + x1) / 2, y, z + 0.03), (x1 - x0, 0.09, 0.05), 0.010)
    n = max(2, round((x1 - x0) / 0.115))
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        s.use(marble(0)).lathe([(0.026, 0.05), (0.036, 0.11), (0.017, 0.18), (0.024, 0.25), (0.030, 0.285)], 10, (x, y, z))


def lamp_post(s, x, y, z, h, half=0.070):
    s.use(marble(0)).box((x, y, z + h / 2), (2 * half, 2 * half, h), 0.014)
    s.use(marble(1)).box((x, y, z + h + 0.015), (2 * half + 0.05, 2 * half + 0.05, 0.04), 0.010)
    s.use(gold()).lathe([(0.045, 0), (0.055, 0.015), (0.03, 0.035)], 14, (x, y, z + h + 0.03))
    s.use(glow(power=1.7)).ball((x, y, z + h + 0.115), 0.075, n=3)


def nest():
    s = Shape("nest")
    mid = DEEP / 2 + 0.05
    s.use(marble(2)).box((0, mid, 0.05), (2 * HALF + 0.22, DEEP + 0.20, 0.13), 0.02)
    s.use(hue(P.PLUM, second="#7d69c0", mottle=0.10, worn=0.3, vary=0)).box((0, mid, HIGH / 2 + 0.04), (2 * HALF, DEEP, HIGH - 0.12), 0.014)
    s.use(gold())
    for z in (0.125, HIGH - 0.045):
        s.box((0, mid, z), (2 * HALF + 0.05, DEEP + 0.05, 0.030), 0.008)
    s.use(marble(0)).box((0, mid, HIGH), (2 * HALF + 0.14, DEEP + 0.14, 0.07), 0.016)
    s.use(glow(power=1.2))
    for i in range(14):
        x = -HALF + (i + 0.5) * 2 * HALF / 14
        if abs(x) > FLIGHT + 0.16:
            s.ball((x, 0.045, HIGH / 2 + 0.03), 0.034, (1, 0.5, 1), 2)
    top = HIGH + 0.03
    for side in (-1, 1):
        a, b = sorted((side * (FLIGHT + 0.10), side * (HALF - 0.02)))
        balustrade(s, a, b, 0.10, top)
        lamp_post(s, side * (FLIGHT + 0.08), 0.10, top, 0.40)
        lamp_post(s, side * (HALF - 0.03), 0.10, top, 0.40)
        s.use(marble(0)).box((side * (FLIGHT + HALF) / 2 + side * 0.03, 0.10, top + 0.18), (0.11, 0.11, 0.36), 0.014)
        s.box((side * (FLIGHT + HALF) / 2 + side * 0.03, 0.10, top + 0.375), (0.15, 0.15, 0.035), 0.008)
        lamp_post(s, side * (FLIGHT + 0.36), -0.56, -0.04, 0.42, 0.075)
    for i in range(STEPS):  # each one wider and nearer
        z = top - (i + 0.5) * (top + 0.02) / STEPS
        wide = 2 * (FLIGHT + 0.05 * i)
        s.use(marble(i % 2)).box((0, 0.02 - 0.115 * i, z / 2 + 0.02), (wide, 0.20, z + 0.04), 0.014)
    # behind the heap, the crescent on its stem, two stars hung from its horn
    s.use(hue("#f6cd6a", second="#ffe6a8", rough=0.4, metal=0.12, glow=0.10, mottle=0.08, worn=0.5, vary=0))
    crescent(s, (-0.30, 0.98, top + 1.33), 0.98, 0.17, -0.38)
    for x, up, long in ((0.16, 2.08, 0.42), (0.40, 1.98, 0.24)):
        s.use(gold()).tube([(x, 0.98, top + up), (x, 0.98, top + up - long)], 0.008, 5)
        s.use(hue("#ffe9a8", second="#fff6d4", glow=0.6, worn=0.2, vary=0))
        star(s, (x, 0.96, top + up - long - 0.10), 0.115, 0.05)
    for i, (x, y, z, wide, thick, col, lean) in enumerate(HEAP):
        pillow(s, (x, y, top + z), wide, 0.66, thick, col, (0.16, lean, 0.06 * (-1) ** i))
    return s.mesh()


# Its lamps, as props.LAMPS has the others': (x, y, z) at size 1, and power.
LAMPS = tuple(((side * x, y, z), 2.6) for side in (-1, 1) for x, y, z in ((0.98, -0.72, 0.52), (0.70, -0.05, 0.92), (2.09, -0.05, 0.92)))
