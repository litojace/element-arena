"""Coilworks' machines, large and small, that both its things (props.py) and
its buildings use."""
import math

from kit import TAU, Shape

from . import palette as P
from .town import hoop, insulator


def torus(s, r, thick, z, at=(0, 0), n=34, round=10, closed=False):  # noqa: A002
    """`closed`: for one seen close, its ends at the back and run past each
    other, so that no gap shows."""
    turns = [TAU / 4 + i * TAU / n for i in range(-1, n + 2)] if closed else [i * TAU / n for i in range(n + 1)]
    line = [(at[0] + r * math.cos(a), at[1] + r * math.sin(a), z) for a in turns]
    s.tube(line, thick, round, **({"about": (0, 0, 1)} if closed else {}))


def coil(seed=0, core=False, live=True, polished=False):
    """A great coil two units tall: plinth, porcelain, copper, a steel crown;
    the ball on it shines while it is `live`. `polished`: for one seen close,
    its crown and copper bright, and rounder."""
    s = Shape("coil", seed)
    wire, metal, n = (P.copper_wire(), P.chrome(), 72) if polished else (P.copper(), P.steel(1), 34)
    s.use(P.steel(0)).box((0, 0, 0.13), (0.64, 0.50, 0.30), 0.02)
    s.use(P.steel(1)).box((0, 0, 0.29), (0.70, 0.56, 0.05), 0.012)
    P.hazard(s, -0.30, 0.30, -0.262, 0.03, 0.085, 0.10)
    insulator(s, 0, 0, 0.32, 0.17, 2, core)
    s.use(P.iron()).lathe([(0.20, 0.0), (0.20, 0.06), (0.17, 0.09)], 28, (0, 0, 0.64))
    s.use(P.copper(True)).lathe([(0.125, 0.70), (0.125, 1.64)], 28)
    s.use(wire)
    for i in range(24):
        torus(s, 0.133, 0.017, 0.725 + i * 0.038, n=n, closed=polished)
    s.use(metal).lathe([(0.05, 1.64), (0.16, 1.66), (0.16, 1.70), (0.05, 1.72)], 28)
    torus(s, 0.23, 0.085, 1.78, n=n, round=28 if polished else 10, closed=polished)
    s.lathe([(0.24, 1.76), (0.24, 1.80)], 28)
    s.use(P.lit("#d8ecff", 1.1) if live else P.dark_glass()).ball((0, 0, 1.92), 0.055, n=3)
    s.use(metal).tube([(0, 0, 1.78), (0, 0, 1.88)], 0.03, 8)
    return s.mesh()


CROWN = 1.80  # how high its crown is


def barrier(s, x0, x1, y, z, k=1.0, step=0.75, core=False):
    """The copper pipe that runs along the Ring on its insulators; `core`: for
    whoever sees it level, with the stems inside them."""
    s.use(P.copper()).tube([(x0, y, z + 0.26 * k), ((x0 + x1) / 2, y, z + 0.26 * k), (x1, y, z + 0.26 * k)], 0.055 * k, 14)
    n = max(2, round((x1 - x0) / step))
    for i in range(n + 1):
        x = x0 + 0.06 + (x1 - x0 - 0.12) * i / n
        s.use(P.iron()).box((x, y, z + 0.02), (0.13 * k, 0.13 * k, 0.05), 0.008)
        insulator(s, x, y, z + 0.035, 0.062 * k, 2, core)
        if core:                                             # the pin that carries the pipe, where the gap under it is seen
            s.use(P.steel(1)).tube([(x, y, z + 0.04), (x, y, z + 0.25 * k)], 0.020 * k, 10)
        s.use(P.iron()).box((x, y - 0.004, z + 0.255 * k), (0.045, 0.135 * k, 0.13 * k), 0.008)


def wheel(s, x, y, z, r, material=None, closed=False):
    """`closed`: its rim without a seam, for one seen close."""
    s.use(material or P.iron())
    rim = lambda a: (x + r * math.cos(a), y, z + r * math.sin(a))
    if closed:
        hoop(s, rim, r * 0.16, 18, 7)
    else:
        s.tube([rim(i * TAU / 18) for i in range(19)], r * 0.16, 7)
    for i in range(3):
        a = i * TAU / 6 + 0.3
        s.tube([(x - r * math.cos(a), y, z - r * math.sin(a)), (x + r * math.cos(a), y, z + r * math.sin(a))], r * 0.09, 5)
    s.ball((x, y - 0.01, z), r * 0.24, (1, 0.6, 1), 2)


def cart(seed, material, closed=False):
    """A yard cart, half a unit long. `closed`: for one seen close, its rim
    four straight rods with a round corner between two, its wheels seamless."""
    s = Shape("cart", seed)
    top, foot, z0, z1 = 0.27, 0.19, 0.12, 0.37
    s.use(material)
    for y0, y1 in ((-0.15, -0.12), (0.12, 0.15)):
        s.slab([(-foot, z0), (foot, z0), (top, z1), (-top, z1)], y0, y1)
    for side in (-1, 1):
        s.tube([(side * foot, -0.13, z0), (side * foot, 0.13, z0)], 0.015, 5)
        s.sheet([[(side * foot, -0.14, z0), (side * foot, 0.14, z0)], [(side * top, -0.14, z1), (side * top, 0.14, z1)]], both=True)
    s.box((0, 0, z0 + 0.01), (2 * foot, 0.28, 0.025), 0.004)
    s.use(P.steel(1))
    corners = [(-top, -0.14, z1), (top, -0.14, z1), (top, 0.14, z1), (-top, 0.14, z1)]
    if closed:
        for i, corner in enumerate(corners):
            s.tube([corner, corners[i - 1]], 0.014, 8)
            s.ball(corner, 0.0155, n=2)
    else:
        s.tube([*corners, corners[0]], 0.014, 6)
    for x in (-0.13, 0.13):
        for y in (-0.17, 0.17):
            wheel(s, x, y, 0.085, 0.085, P.steel(1) if y < 0 else None, closed)
    return s.mesh()
