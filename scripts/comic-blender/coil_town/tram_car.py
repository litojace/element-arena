"""The town's tram seen close: red under cream, round at both ends, its lamps
lit from within. As long and as tall as the trail map's (coilworks/depot.py),
which is made to be seen from far off."""
import math

import trailkit  # noqa: F401
from coilworks import palette as P
from coilworks.machines import wheel
from kit import Shape, hue

LONG, DEEP, ROUND = 2.26, 0.48, 0.17
SKIRT, SILL, EAVE = 0.17, 0.47, 0.90
DOORS, WINDOWS = (-0.70, 0.70), (-0.97, -0.42, -0.21, 0.0, 0.21, 0.42, 0.97)
FRONT = -DEEP / 2


def outline(out=0.0):
    """Its plan, round at the corners, `out` wider all round."""
    points = []
    for cx, cy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
        for i in range(8):
            a = math.radians(a0 + i * 90 / 7)
            points.append((cx * (LONG / 2 - ROUND) + (ROUND + out) * math.cos(a), cy * (DEEP / 2 - ROUND) + (ROUND + out) * math.sin(a)))
    return points + points[:1]


def shell(s, stuff, levels):
    """Walls through `levels`: how high, how much wider."""
    s.use(stuff).sheet([[(x, y, z) for x, y in outline(out)] for z, out in levels], both=True)


def roof(s):
    """A low curve over the eave, the raised middle with its little windows,
    and vents along it."""
    top = hue("#7f8cb4", second="#a8b6d8", rough=0.45, mottle=0.14, worn=0.4, vary=0)
    levels = [(EAVE + 0.02 + 0.10 * math.sin(a), 0.035 - 0.16 * (1 - math.cos(a))) for a in [i * math.pi / 2 / 6 for i in range(7)]]
    s.use(top).sheet([[(x * (1 if i < 6 else 0.97), y, z) for x, y in outline(max(out, -ROUND + 0.012))] for i, (z, out) in enumerate(levels)], both=True)
    s.box((0, 0, EAVE + 0.115), (LONG * 0.90, DEEP * 0.52, 0.045), 0.012)
    s.use(P.plain(P.CREAM)).box((0, 0, EAVE + 0.150), (LONG * 0.74, DEEP * 0.42, 0.075), 0.010)
    s.use(top).box((0, 0, EAVE + 0.196), (LONG * 0.78, DEEP * 0.52, 0.026), 0.010)
    for i in range(9):
        s.use(P.dark_glass()).box((-0.68 + i * 0.17, -DEEP * 0.21 - 0.003, EAVE + 0.152), (0.115, 0.010, 0.042), 0.003)
    for x in (-0.62, -0.30, 0.62):
        s.use(P.copper(True)).box((x, 0, EAVE + 0.225), (0.13, 0.12, 0.04), 0.014)


def pane(s, x, z, wide, tall, glass, y=FRONT):
    s.use(glass).box((x, y - 0.003, z), (wide, 0.014, tall), 0.012)
    s.use(P.plain("#a8433c", second="#c65a4c"))
    for u in (-1, 1):
        s.box((x + u * (wide / 2 + 0.006), y - 0.009, z), (0.016, 0.022, tall + 0.026), 0.005)
        s.box((x, y - 0.009, z + u * (tall / 2 + 0.006)), (wide + 0.026, 0.022, 0.016), 0.005)


def door(s, x, glass):
    s.use(hue("#b03f38", second="#cf5f50", rough=0.35, mottle=0.12, worn=0.3, vary=0)).box((x, FRONT - 0.004, 0.53), (0.31, 0.024, 0.68), 0.012)
    for u in (-1, 1):
        s.use(P.plain("#8d302c")).box((x + u * 0.073, FRONT - 0.013, 0.53), (0.128, 0.012, 0.63), 0.008)
        s.use(glass).box((x + u * 0.073, FRONT - 0.020, 0.64), (0.098, 0.010, 0.36), 0.008)
        s.use(P.copper()).tube([(x + u * 0.018, FRONT - 0.034, 0.36), (x + u * 0.018, FRONT - 0.034, 0.52)], 0.0065, 7)
    s.use(P.iron()).box((x, FRONT - 0.045, 0.155), (0.33, 0.11, 0.024), 0.006)     # its step


def seat_backs(s):
    for x in WINDOWS[1:-1]:
        s.use(P.plain("#8f5a34", second="#a86e44")).box((x, FRONT - 0.011, 0.588), (0.105, 0.004, 0.045), 0.0015)


def trucks(s):
    s.use(P.iron()).box((0, 0, 0.145), (LONG * 0.86, DEEP * 0.8, 0.07), 0.012)
    for x in DOORS:
        for u in (-0.135, 0.135):
            wheel(s, x + u, FRONT + 0.02, 0.085, 0.085, P.steel(2), closed=True)
        s.use(P.iron()).box((x, FRONT - 0.004, 0.092), (0.40, 0.022, 0.034), 0.008)
        for u in (-0.135, 0.135):
            s.use(P.steel(1)).ball((x + u, FRONT - 0.018, 0.088), 0.017, (1, 0.7, 1), 2)


AT_WIRE, LOOSE = (0.60, 1.52), (0.60, 1.34)        # where its pole's end is: along it, and how high


def car(live=True, tip=None):
    """`tip`: where its pole's end is, for a wire that hangs lower."""
    s = Shape("tram-car", 1)
    red, cream = hue(P.TRAM, second="#e06a56", rough=0.32, mottle=0.14, grain=5, worn=0.3, vary=0), hue(P.CREAM, second="#fff6e0", rough=0.38, mottle=0.10, grain=5, worn=0.25, vary=0)
    glass = P.lit("#ffc468", 0.62) if live else P.dark_glass()
    trucks(s)
    shell(s, red, ((SKIRT, -0.012), (SKIRT + 0.02, 0.0), (SILL, 0.0)))
    shell(s, cream, ((SILL, 0.0), (EAVE, 0.0)))
    shell(s, P.plain("#f0c04e"), ((SILL - 0.014, 0.004), (SILL - 0.010, 0.010), (SILL + 0.010, 0.010), (SILL + 0.014, 0.004)))
    shell(s, P.copper(), ((EAVE - 0.012, 0.0), (EAVE - 0.008, 0.035), (EAVE + 0.022, 0.035)))
    roof(s)
    for x in WINDOWS:
        pane(s, x, 0.685, 0.150 if abs(x) < 0.5 else 0.125, 0.255, glass)
    seat_backs(s)
    for x in DOORS:
        door(s, x, glass)
    for side in (-1, 1):
        x = side * (LONG / 2 + 0.004)
        s.use(P.steel(1)).ball((x, -0.10, 0.34), 0.055, (0.45, 1, 1), 3)
        s.use(P.lit(P.BULB, 1.05) if live else P.dark_glass()).ball((x + side * 0.012, -0.10, 0.34), 0.040, (0.6, 1, 1), 3)
        s.use(P.iron()).box((x, 0, 0.17), (0.07, DEEP * 0.72, 0.045), 0.012)      # its bumper
    pole(s, tip or (AT_WIRE if live else LOOSE))
    return s.mesh()


def pole(s, tip):
    """From the swivel on its roof up to the wire; sprung loose without power."""
    x, z = 0.14, EAVE + 0.24
    end = (tip[0], 0, tip[1])
    s.use(P.iron()).box((x, 0, z), (0.24, 0.14, 0.04), 0.008)
    s.use(P.steel(1)).tube([(x, 0, z + 0.03), end], [0.015, 0.009], 8)
    for i in range(7):
        t = 0.06 + i * 0.035
        s.use(P.copper()).ball((x + (end[0] - x) * t, 0, z + 0.03 + (end[2] - z - 0.03) * t), 0.022, (1, 1, 0.5), 1)
    s.ball(end, 0.022, (1, 0.6, 1), 2)
