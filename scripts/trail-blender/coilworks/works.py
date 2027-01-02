"""The works' hall, open to the road: the band's stage in it, eight red chairs
with an instrument on each, and nobody there."""
import math

import kit
import lamps
from kinds import THING
from kit import TAU, Shape, hue

from . import palette as P

HALF, FRONT, BACK = 2.26, 2.38, 3.90      # the hall's half width, its open front and its back wall
EAVE, RIDGE = 1.62, 1.74
STAGE = (1.68, 2.62, 3.62, 0.26)          # half width, near, far, how high


def shell():
    s = Shape("worksHall", 1)
    deep = BACK - FRONT
    wall = hue("#535c8c", second="#7280b4", mottle=0.18, worn=0.3, vary=0.03)
    for i in range(38):  # ribbed steel at its back
        s.use(wall).box((-HALF + (i + 0.5) * 2 * HALF / 38, deep, EAVE / 2 + 0.1), (2 * HALF / 38 - 0.012, 0.05, EAVE + 0.2), 0.012)
    for side in (-1, 1):
        s.box((side * HALF, deep / 2, EAVE / 2), (0.05, deep, EAVE), 0.008)
        s.use(P.steel(0)).box((side * (HALF - 0.02), 0, EAVE / 2), (0.15, 0.15, EAVE), 0.016)
        s.use(P.steel(1)).box((side * (HALF - 0.02), 0, 0.05), (0.24, 0.24, 0.10), 0.014)
        s.use(wall)
    s.use(P.steel(1)).box((0, -0.02, EAVE), (2 * HALF + 0.22, 0.16, 0.15), 0.016)
    s.use(P.plain("#f0c04e")).box((0, -0.105, EAVE - 0.02), (2 * HALF, 0.012, 0.030), 0.003)
    n = 24
    for i in range(n):  # copper sheets on the roof
        s.use(P.copper(i % 5 == 3)).box((-HALF + (i + 0.5) * 2 * HALF / n, deep / 2, (EAVE + RIDGE) / 2 + 0.09), (2 * HALF / n - 0.012, math.hypot(deep + 0.2, RIDGE - EAVE), 0.035), 0.008, (math.atan2(RIDGE - EAVE, deep), 0, 0))
    # its high windows, the storm in them: blue in the west, gold in the east
    for i in range(6):
        x = -1.95 + i * 0.78
        s.use(P.lit(P.WEST if i < 3 else "#e8a63c", 0.55)).box((x, deep - 0.035, 1.02), (0.42, 0.02, 0.26), 0.004)
        s.use(P.iron()).box((x, deep - 0.05, 1.02), (0.018, 0.02, 0.26), 0.002).box((x, deep - 0.05, 0.89), (0.48, 0.03, 0.02), 0.002)
    for z, m in ((0.60, P.copper()), (0.53, P.steel(1))):
        s.use(m).tube([(-HALF, deep - 0.06, z), (HALF, deep - 0.06, z)], 0.022, 8)
    return s


def screen(s, at, live=True):
    """Bars of light for the music there would be; or off."""
    x, y, z = at
    s.use(P.plain("#20264a")).box((x, y, z), (1.56, 0.05, 0.40), 0.014)
    s.use(P.steel(2)).box((x, y + 0.01, z - 0.21), (1.62, 0.07, 0.03), 0.006)
    for i in range(24 if live else 0):
        h = 0.05 + 0.24 * abs(math.sin(i * 1.7) * math.cos(i * 0.6 + 1))
        s.use(P.lit(P.WEST if i < 8 else "#cfe0ff" if i < 14 else P.EAST, 0.95)).box((x - 0.69 + i * 0.06, y - 0.03, z - 0.17 + h / 2), (0.036, 0.012, h), 0.003)


def chair(s, x, y, z):
    red = hue("#d8493f", second="#f07a62", rough=0.4, mottle=0.1, worn=0.2, vary=0)
    s.use(red).box((x, y, z + 0.20), (0.20, 0.19, 0.035), 0.012)
    s.box((x, y + 0.095, z + 0.365), (0.20, 0.030, 0.15), 0.014)
    s.use(P.steel(1))
    for sx in (-1, 1):
        s.tube([(x + sx * 0.08, y - 0.07, z), (x + sx * 0.08, y - 0.07, z + 0.19)], 0.009, 5)
        s.tube([(x + sx * 0.08, y + 0.095, z), (x + sx * 0.08, y + 0.095, z + 0.36)], 0.009, 5)


def instrument(s, i, x, y, z):
    """What waits on each chair."""
    def guitar(col, k):
        s.use(hue(col, second="#ffffff", rough=0.3, mottle=0.08, worn=0, vary=0)).ball((x, y, z + 0.085 * k), 0.080 * k, (1, 0.35, 1), 3).ball((x, y, z + 0.18 * k), 0.058 * k, (1, 0.40, 1), 3)
        s.use(P.plain("#3c2a30")).ball((x, y - 0.03, z + 0.13 * k), 0.022 * k, (1, 0.4, 1), 2)
        s.use(P.wood()).box((x, y - 0.012, z + 0.32 * k), (0.026, 0.018, 0.24 * k), 0.003)
    if i == 0:
        guitar("#58b8a0", 1.0)
    elif i == 1:  # a horn
        s.use(P.plain("#f0c04e", rough=0.3, metal=0.4)).tube([(x - 0.12, y - 0.02, z + 0.06), (x, y - 0.02, z + 0.06), (x + 0.08, y - 0.02, z + 0.06), (x + 0.14, y - 0.02, z + 0.06)], [0.012, 0.014, 0.022, 0.058], 12)
        s.tube([(x - 0.07 + 0.05 * math.cos(a), y - 0.02, z + 0.065 + 0.035 * math.sin(a)) for a in [k * TAU / 14 for k in range(15)]], 0.010, 6)
    elif i == 2:  # keys
        s.use(P.plain("#2f3352")).box((x, y - 0.03, z + 0.03), (0.24, 0.12, 0.05), 0.008)
        s.use(P.plain("#f6f1e6"))
        for k in range(7):
            s.box((x - 0.09 + k * 0.030, y - 0.05, z + 0.058), (0.025, 0.07, 0.010), 0.002)
    elif i == 3:  # a drum
        s.use(P.plain("#d8493f")).lathe([(0.085, 0.01), (0.085, 0.10)], 20, (x, y - 0.01, z))
        s.use(P.plain("#fbf4e6")).lathe([(0.090, 0.10), (0.090, 0.122)], 20, (x, y - 0.01, z)).lathe([(0.090, 0.0), (0.090, 0.018)], 20, (x, y - 0.01, z))
    elif i == 4:  # a tambourine
        s.use(P.wood()).tube([(x + 0.075 * math.cos(a), y - 0.03, z + 0.09 + 0.075 * math.sin(a)) for a in [k * TAU / 20 for k in range(21)]], 0.015, 7)
    elif i == 5:  # a pair of cymbals
        s.use(P.plain("#f0c04e", rough=0.3, metal=0.4))
        for k in (0, 1):
            s.lathe([(0.004, 0.022), (0.03, 0.016), (0.085, 0.0)], 20, (x, y - 0.01, z + 0.01 + k * 0.03), close=False)
    elif i == 6:  # a triangle
        s.use(P.steel(1)).tube([(x - 0.075, y - 0.03, z + 0.02), (x + 0.075, y - 0.03, z + 0.02), (x, y - 0.03, z + 0.15), (x - 0.065, y - 0.03, z + 0.035)], 0.010, 6)
    else:
        guitar("#9a78d0", 1.12)


def band(s, near, far, back, live=True, empty=None):
    """The stage from `near` to `far`, all that waits on it, the screen on the
    wall at `back`, the truss over its front; or all of it dark. `empty`: the
    chair nothing waits on, counted from 0."""
    half, _, _, high = STAGE
    s.use(P.steel(0)).box((0, (near + far) / 2, high / 2), (2 * half, far - near, high), 0.014)
    for i in range(6):
        s.use(P.steel(1 if i % 2 else 0)).box((-half + (i + 0.5) * half / 3, (near + far) / 2, high + 0.004), (half / 3 - 0.012, far - near + 0.04, 0.02), 0.005)
    P.hazard(s, -half, half, near - 0.03, 0.03, 0.19, 0.24)
    for i in range(8):
        x, y = -0.86 + i * 0.335, (near + far) / 2 + 0.02
        chair(s, x, y, high + 0.01)
        if i != empty:
            instrument(s, i, x, y - 0.03, high + 0.225)
    # the sound desk
    s.use(P.plain("#39406a", second="#5a66a0")).box((-1.36, near + 0.45, high + 0.20), (0.46, 0.36, 0.40), 0.02)
    s.use(P.plain("#262b4c")).box((-1.36, near + 0.45, high + 0.41), (0.50, 0.40, 0.04), 0.010)
    for x in (-1.46, -1.26):
        s.use(P.lit(P.WEST_CORE, 1.0) if live else P.dark_glass()).ball((x, near + 0.255, high + 0.28), 0.040, (1, 0.4, 1), 2)
    screen(s, (0.14, back - 0.09, 0.84), live)
    # the truss and its lamps
    for z in (1.24, 1.34):
        s.use(P.steel(1)).tube([(-half + 0.1, near + 0.10, z), (half - 0.1, near + 0.10, z)], 0.014, 7)
    for i in range(17):
        u = lambda k: -half + 0.1 + (2 * half - 0.2) * k / 17
        s.tube([(u(i), near + 0.10, 1.24 if i % 2 else 1.34), (u(i + 1), near + 0.10, 1.34 if i % 2 else 1.24)], 0.007, 4)
    for side in (-1, 1):
        s.tube([(side * (half - 0.14), near + 0.10, high), (side * (half - 0.14), near + 0.10, 1.34)], 0.018, 7)
    for i in range(6):
        x = -1.25 + i * 0.5
        s.use(P.iron()).lathe([(0.03, 1.21), (0.055, 1.13)], 14, (x, near + 0.10, 0), close=False)
        s.use(P.lit(("#a9c9ff", P.BULB)[i % 2], 1.05) if live else P.dark_glass()).ball((x, near + 0.10, 1.13), 0.042, n=2)


def hall(stop):
    s = shell()
    near, far = STAGE[1] - FRONT, STAGE[2] - FRONT
    band(s, near, far, BACK - FRONT)
    kit.stand(s.mesh(), (stop, FRONT, 0.012), index=THING)
    for i, x in enumerate((-1.3, -0.45, 0.45, 1.3)):
        lamps.light((stop + x, FRONT + near + 0.12, 1.02), 9, ("#8fbaff", "#ffc46a")[i % 2], 0.12)
    lamps.light((stop, FRONT - 0.7, 1.0), 7, "#ffcf8c", 0.3)
