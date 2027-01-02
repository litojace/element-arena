"""The depot: its roof's parapet with two neon signs, and below it the track
with the town's one tram under the wire."""
import math

import kit
import lamps
from kinds import LITTLE, THING
from kit import TAU, Shape, hue

from . import palette as P
from .land import ROOF
from .machines import wheel

PARAPET_Y, PARAPET = 3.85, 0.50


# ---- the signs, in pictures only
def bolt_sign(k):
    return [[(0.02 * k, 0.42 * k), (-0.13 * k, 0.02 * k), (0.01 * k, 0.02 * k), (-0.06 * k, -0.36 * k), (0.15 * k, 0.10 * k), (0.02 * k, 0.10 * k), (0.02 * k, 0.42 * k)]]


def round_(r, x=0, z=0, n=26, a0=0.0, a1=TAU):
    return [(x + r * math.cos(a0 + (a1 - a0) * i / n), z + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def box_(x0, x1, z0, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1), (x0, z0)]


def tram_sign(k):
    return [box_(-0.34 * k, 0.34 * k, -0.22 * k, 0.24 * k), *[box_((-0.26 + i * 0.19) * k, (-0.12 + i * 0.19) * k, -0.02 * k, 0.14 * k) for i in range(3)], round_(0.06 * k, -0.19 * k, -0.30 * k), round_(0.06 * k, 0.19 * k, -0.30 * k), [(0, 0.24 * k), (0.14 * k, 0.40 * k)]]


def gear_sign(k):
    teeth = [((0.36 if i % 4 < 2 else 0.28) * k * math.cos(i * TAU / 32), (0.36 if i % 4 < 2 else 0.28) * k * math.sin(i * TAU / 32)) for i in range(33)]
    return [teeth, round_(0.12 * k)]


def cup_sign(k):
    return [[(-0.20 * k, 0.20 * k), (-0.14 * k, -0.34 * k), (0.14 * k, -0.34 * k), (0.20 * k, 0.20 * k)], [(-0.26 * k, 0.20 * k), (0.26 * k, 0.20 * k)], [(0.02 * k, 0.20 * k), (0.12 * k, 0.44 * k)], round_(0.035 * k, -0.05 * k, -0.20 * k, 12), round_(0.035 * k, 0.06 * k, -0.22 * k, 12), round_(0.035 * k, 0.0, -0.08 * k, 12)]


def neon(x, wide, tall, frame, marks):
    s = Shape("neonSign")
    y, z0 = PARAPET_Y + 0.02, PARAPET + 0.16
    s.use(P.iron())
    for u in (-0.36, 0.36):
        s.tube([(x + u * wide, y, PARAPET - 0.02), (x + u * wide, y, z0 + 0.05)], 0.028, 8)
        s.tube([(x + u * wide, y + 0.32, PARAPET - 0.02), (x + u * wide, y + 0.03, z0 + tall * 0.7)], 0.018, 6)
    s.use(P.plain("#262a4c")).box((x, y, z0 + tall / 2), (wide, 0.09, tall), 0.03)
    s.use(P.steel(2))
    for z in (z0, z0 + tall):
        s.box((x, y, z), (wide + 0.05, 0.12, 0.035), 0.010)
    for u in (-1, 1):
        s.box((x + u * wide / 2, y, z0 + tall / 2), (0.035, 0.12, tall), 0.010)
    front = y - 0.066
    s.use(P.lit(frame, 1.25)).tube([(x + u, front, z0 + v) for u, v in box_(-wide / 2 + 0.07, wide / 2 - 0.07, 0.07, tall - 0.07)], 0.017, 8)
    for (paths, col), u in zip(marks, (-0.23, 0.22)):
        s.use(P.lit(col, 1.25))
        for path in paths(tall * 0.80):
            s.tube([(x + u * wide + a, front - 0.012, z0 + tall / 2 + b) for a, b in path], 0.015, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    lamps.light((x, front - 0.7, z0 + 0.1), 20, frame, 0.25)


def roof_edge(stop):
    """A brick parapet along the back of the roof, a pier at each end."""
    s = Shape("parapet", 3)
    x0, x1 = ROOF[0] + 0.12, ROOF[1] - 0.12
    brick = hue("#a15e68", second="#c98a88", blocks=(0.15, 0.062, "#5c3a52", 0), mottle=0.22, bump=0.5, worn=0.35, vary=0.02)
    s.use(brick).box(((x0 + x1) / 2, PARAPET_Y + 0.12, PARAPET / 2 - 0.03), (x1 - x0, 0.22, PARAPET + 0.04), 0.006)
    s.use(P.steel(1)).box(((x0 + x1) / 2, PARAPET_Y + 0.12, PARAPET), (x1 - x0, 0.30, 0.05), 0.012)
    for x in (x0, x1):
        s.use(brick).box((x, PARAPET_Y + 0.08, 0.33), (0.30, 0.36, 0.72), 0.008)
        s.use(P.steel(1)).box((x, PARAPET_Y + 0.08, 0.70), (0.38, 0.44, 0.06), 0.012)
    s.use(P.iron())
    for x in (stop - 0.05, stop + 2.2, stop - 2.2):  # work lamps
        s.box((x, PARAPET_Y - 0.03, 0.36), (0.06, 0.08, 0.03), 0.005)
        s.use(P.lit(P.BULB, 1.05)).ball((x, PARAPET_Y - 0.06, 0.33), 0.028, n=2)
        s.use(P.iron())
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    neon(stop - 1.28, 1.84, 0.80, P.PINK, ((bolt_sign, P.AMBER), (tram_sign, P.PINK)))
    neon(stop + 1.28, 1.52, 0.74, P.CYAN, ((gear_sign, P.AMBER), (cup_sign, P.CYAN)))


# ---- the track
def tram(live=True, closed=False):
    """The town's tram, 2.3 long, lit from within; or dark, its pole down.
    `closed`: its wheels seamless, for one seen close."""
    s = Shape("tram", 1)
    long, deep = 2.26, 0.46
    f = -deep / 2
    s.use(P.iron()).box((0, 0, 0.13), (long * 0.9, deep * 0.9, 0.10), 0.012)
    for x in (-0.76, -0.50, 0.50, 0.76):
        wheel(s, x, f + 0.03, 0.085, 0.085, closed=closed)
    red, cream = hue(P.TRAM, second="#ea7a64", rough=0.35, mottle=0.12, worn=0.25, vary=0), hue(P.CREAM, second="#fff6e0", rough=0.4, mottle=0.08, worn=0.2, vary=0)

    def shell(z0, z1, mat, out=0.0):  # round at both ends
        end = lambda side: [(side * (long / 2 - 0.10 + 0.10 * math.cos(a)), (deep / 2 + out) * math.sin(a) ** 1) for a in [-math.pi / 2 + i * math.pi / 10 for i in range(11)]]
        loop = end(1) + [(x, y) for x, y in end(-1)[::-1]]
        s.use(mat).sheet([[(x, y, z) for x, y in loop + loop[:1]] for z in (z0, z1)], both=True)

    shell(0.15, 0.44, red)
    shell(0.44, 0.86, cream)
    s.use(P.plain("#f0c04e")).box((0, f - 0.004, 0.445), (long * 0.9, 0.012, 0.022), 0.003)
    s.use(cream).ball((0, 0, 0.85), 1, (long / 2 + 0.03, deep / 2 + 0.05, 0.10), 4)
    s.use(hue("#7f8cb4", second="#a8b6d8", worn=0.3, vary=0)).ball((0, 0, 0.89), 1, (long / 2 - 0.10, deep / 2 - 0.02, 0.10), 4)
    glass = P.lit("#ffc468", 0.62) if live else P.dark_glass()
    for x in (-0.98, -0.42, -0.21, 0.0, 0.21, 0.42, 0.98):
        w = 0.15
        s.use(glass).box((x, f - 0.004, 0.65), (w, 0.014, 0.25), 0.012)
        s.use(P.plain("#a8433c")).box((x, f - 0.010, 0.70), (w + 0.03, 0.014, 0.012), 0.002)
        if abs(x) < 0.5:
            s.use(P.plain("#8f5a34")).box((x, f - 0.012, 0.555), (0.09, 0.010, 0.05), 0.010)
    for x in (-0.70, 0.70):  # its doors
        s.use(red).box((x, f - 0.008, 0.48), (0.30, 0.022, 0.66), 0.010)
        for u in (-0.068, 0.068):
            s.use(glass).box((x + u, f - 0.020, 0.55), (0.10, 0.012, 0.44), 0.006)
    s.use(P.lit(P.BULB, 1.05) if live else P.dark_glass())
    for side in (-1, 1):
        s.ball((side * (long / 2 - 0.02), -0.12, 0.32), 0.040, (0.7, 1, 1), 2)
    s.use(P.iron()).tube([(0.10, 0, 0.98), (0.56, 0, 1.36 if live else 1.22)], 0.012, 6)  # the pole to its wire
    s.box((0.10, 0, 0.98), (0.20, 0.12, 0.05), 0.008)
    return s.mesh()


def track(terrain, stop):
    """Rails between two buffers, the wire over them, the tram."""
    y, x0, x1, wire = 2.42, stop - 1.04, stop + 1.78, 1.39
    s = Shape("track", 2)
    n = round((x1 - x0) / 0.145)
    for i in range(n):
        s.use(kit.timber("#8a6a5c", "#4e3a40")).box((x0 + (i + 0.5) * (x1 - x0) / n, y, 0.025), (0.080, 0.62, 0.05), 0.008)
    for dy in (-0.20, 0.20):
        s.use(P.steel(1)).box(((x0 + x1) / 2, y + dy, 0.075), (x1 - x0, 0.028, 0.055), 0.006)
    for x in (x0, x1):
        s.use(P.iron())
        for dy in (-0.17, 0.17):
            s.box((x, y + dy, 0.17), (0.055, 0.055, 0.34), 0.006)
        P.hazard(s, x - 0.16, x + 0.16, y - 0.25, 0.22, 0.12, 0.10)
        s.use(P.iron()).box((x, y, 0.28), (0.10, 0.50, 0.11), 0.010)
        # its pole and arm
        side = 1 if x == x0 else -1
        s.tube([(x - side * 0.10, y + 0.42, -0.02), (x - side * 0.10, y + 0.42, wire + 0.16)], 0.026, 9)
        s.tube([(x - side * 0.10, y + 0.42, wire + 0.10), (x + side * 0.30, y, wire + 0.06)], 0.014, 6)
        s.tube([(x - side * 0.10, y + 0.42, wire - 0.12), (x + side * 0.12, y + 0.18, wire + 0.06)], 0.010, 5)
        s.use(P.porcelain()).ball((x + side * 0.30, y, wire + 0.03), 0.026, n=2)
    s.use(P.copper()).tube([(x0 + 0.3 + (x1 - x0 - 0.6) * u, y, wire - 0.05 * 4 * u * (1 - u)) for u in [i / 12 for i in range(13)]], 0.008, 5)
    kit.stand(s.mesh(), (0, 0, float(terrain.ground(stop, y))), index=THING)
    kit.stand(tram(), (stop + 0.37, y, 0.045 + float(terrain.ground(stop, y))), index=THING)
    for x in (-0.6, 0.6):
        lamps.light((stop + 0.37 + x, y - 0.75, 0.40), 2.6, "#ffbe68", 0.2)
    kit.stand(ballast(x0, x1, y), (0, 0, float(terrain.ground(stop, y))), index=LITTLE)


def ballast(x0, x1, y):
    """Broken stone under the sleepers."""
    s = Shape("ballast", 6)
    for i in range(420):
        s.use(hue(("#6c6d90", "#83849f", "#565775")[i % 3], worn=0.2, vary=0)).ball((s.rnd.uniform(x0 - 0.1, x1 + 0.1), y + s.rnd.gauss(0, 0.24), 0.0), s.rnd.uniform(0.020, 0.040), (1, 1, 0.7), 1, 0.4)
    return s.mesh()
