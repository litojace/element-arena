"""The roof itself: steel sheets bent over a low dome, vents and running
boards along it, the pole on its swivel, the wall and its dark panes below."""
import math

import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import sheen
from coilworks import palette as P
from kinds import THING
from kit import Shape, hue

from .views import CROWN, EAVE, PANEL, at, up

LOW, HIGH = up(EAVE[1], EAVE[0]), up(CROWN[1], CROWN[0])
HALF = 2.55                                                 # half as long: its ends show at 540 and 3060
DEEP, ROUND = CROWN[0] - EAVE[0], 0.34                      # from its eave to its crown; its corners
VENTS, SWIVEL, WHEEL = (1010, 1470, 2720), (2190, 704), (2570, 208)
PANES, LAMPS = tuple(730 + k * 246 for k in range(9)), (630, 2970)


def rise(inset):
    """How high the roof is, so far in from its edge."""
    t = min(1.0, max(0.0, inset / DEEP))
    return LOW + (HIGH - LOW) * (1 - (1 - t) ** 2.4)


def top(x, y):
    """The roof's height at a place: it falls to its ends as to its eave."""
    return rise(min(y - EAVE[0], HALF - abs(x)))


def outline(inset):
    """Its plan, `inset` in from the eave, round at the corners."""
    half, deep, r = HALF - inset, DEEP - inset, max(ROUND - inset, 0.02)
    out = []
    for cx, cy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
        for i in range(13):
            a = math.radians(a0 + i * 90 / 12)
            out.append((cx * (half - r) + r * math.cos(a), CROWN[0] + cy * max(deep - r, 0.0) + r * math.sin(a)))
    return out + out[:1]


def on(unit, row):
    """The place on the roof's near side that shows there, and how far down it
    lies from level."""
    lo, hi = EAVE[0], CROWN[0]
    for _ in range(40):
        y = (lo + hi) / 2
        shows = PANEL.horizon + PANEL.focal * (PANEL.eye - top(PANEL.spot(unit, y)[0], y)) / y
        lo, hi = (y, hi) if shows > row else (lo, y)
    x = PANEL.spot(unit, y)[0]
    return x, y, top(x, y)


def sheets(s):
    steel = hue("#7e8dac", second="#a2b1cc", rough=0.30, metal=0.35, mottle=0.22, grain=10, bump=0.2, worn=0.5, vary=0)
    levels = [DEEP * (i / 22) ** 1.7 for i in range(23)]
    s.use(steel).sheet([[(x, y, rise(d)) for x, y in outline(d * 0.999)] for d in levels], both=True)
    for u in range(-4, 5):                                  # lapped seams, riveted
        x = u * HALF / 4.6
        line = [(x, EAVE[0] + d, top(x, EAVE[0] + d) + 0.004) for d in levels if d < DEEP * 0.98]
        s.use(P.steel(1)).tube(line, 0.012, 6)
        s.use(P.steel(2))
        for d in (0.10, 0.28, 0.50, 0.78, 1.10):
            for v in (-0.05, 0.05):
                s.ball((x + v, EAVE[0] + d, top(x + v, EAVE[0] + d) + 0.003), 0.011, (1, 1, 0.5), 1)


def eave(s):
    s.use(hue("#c67a48", second="#e0a06c", rough=0.36, metal=0.4, mottle=0.16, grain=10, worn=0.5, vary=0))
    s.tube([(x, y, LOW - 0.006) for x, y in outline(-0.012)], 0.026, 10)
    cream = hue(P.CREAM, second="#fff6e0", rough=0.38, mottle=0.12, worn=0.3, vary=0)
    wall = outline(0.035)
    s.use(cream).sheet([[(x, y, z) for x, y in wall] for z in (LOW - 0.30, LOW)], both=True)
    y = EAVE[0] + 0.030
    for unit in PANES:
        x, _, head = at(unit, 868, y)
        wide = 172 * y / PANEL.focal
        s.use(P.dark_glass()).box((x, y, head - 0.13), (wide, 0.02, 0.26), 0.02)
        s.use(P.plain("#a8433c", second="#c65a4c")).box((x, y - 0.006, head + 0.010), (wide + 0.05, 0.035, 0.020), 0.006)
        for u in (-1, 1):
            s.box((x + u * (wide / 2 + 0.012), y - 0.006, head - 0.134), (0.022, 0.031, 0.27), 0.006)


def vents(s):
    for unit in VENTS:
        x, y, z = on(unit, 676)
        k = 170 * y / PANEL.focal
        s.move((x, y, z - 0.02), (0, 0, 0), k)
        s.use(P.steel(2)).box((0, 0.1, 0.20), (0.98, 0.70, 0.44), 0.03)
        s.use(P.iron())
        for i in range(4):
            s.box((0, -0.262, 0.12 + i * 0.080), (0.80, 0.035, 0.030), 0.008, (0.5, 0, 0))
        s.use(P.copper()).lathe([(0.60, 0.40), (0.61, 0.43), (0.55, 0.50), (0.36, 0.585), (0.001, 0.62)], 28, (0, 0.1, 0))
        s.move()


def boards(s):
    """Three planks to walk on, on iron feet."""
    a, b = on(860, 744), on(860, 716)
    z = max(a[2], b[2]) + 0.030
    for i in range(3):
        y = a[1] + (b[1] - a[1]) * i / 2
        for j, (u0, u1) in enumerate(((845, 1480), (1490, 2130), (2140, 2755))):
            x0, x1 = PANEL.spot(u0 + i * 22, y)[0], PANEL.spot(u1 + i * 22, y)[0]
            s.use(P.wood()).box(((x0 + x1) / 2, y, z + 0.006 * ((i + j) % 2)), (x1 - x0, 0.11, 0.034), 0.008)
    s.use(P.iron())
    for unit in range(930, 2750, 256):
        x = PANEL.spot(unit, a[1])[0]
        s.box((x, (a[1] + b[1]) / 2, z - 0.05), (0.045, b[1] - a[1] + 0.14, 0.075), 0.008)


def pole(s):
    x, y, z = on(*SWIVEL)
    z += 0.05
    s.use(P.iron()).box((x, y, z), (0.44, 0.30, 0.10), 0.018)
    s.use(P.porcelain())
    for u in (-1, 1):
        s.lathe([(0.03, 0.05), (0.055, 0.065), (0.055, 0.085), (0.03, 0.10)], 16, (x + u * 0.14, y, z))
    s.use(P.steel(1)).box((x, y, z + 0.115), (0.36, 0.13, 0.035), 0.010)
    s.use(P.copper()).ball((x, y - 0.03, z + 0.13), 0.052, n=3)
    a = (x, y - 0.03, z + 0.13)
    b = at(*WHEEL, y - 0.03)
    s.use(P.steel(1)).tube([a, b], [0.020, 0.010], 10)
    on_it = lambda t: tuple(p + (q - p) * t for p, q in zip(a, b))
    lean = math.atan2(b[0] - a[0], b[2] - a[2])
    turns, n = 12, 150                                      # the spring that holds it up
    s.use(P.copper()).tube([(c[0] + 0.038 * math.cos(w) * math.cos(lean), c[1] + 0.038 * math.sin(w), c[2] - 0.038 * math.cos(w) * math.sin(lean))
                            for c, w in ((on_it(0.05 + 0.20 * i / n), i / n * turns * math.tau) for i in range(n + 1))], 0.0075, 6)
    s.move(b, (math.pi / 2, 0, 0))
    s.use(P.copper()).lathe([(0.010, -0.016), (0.026, -0.016), (0.019, 0.0), (0.026, 0.016), (0.010, 0.016), (0.010, -0.016)], 22, close=False)
    s.move()


def lamps(s):
    for unit in LAMPS:
        x, y, z = on(unit, 812)
        z += 0.055
        s.use(P.iron()).box((x, y + 0.03, z - 0.05), (0.09, 0.09, 0.07), 0.010)
        s.use(P.steel(2)).ball((x, y + 0.02, z), 0.040, n=3)
        s.use(P.dark_glass()).ball((x, y - 0.012, z), 0.032, n=3)


def build(camera, look_only=False):
    s = Shape("tram-roof", 1)
    for part in (sheets, eave, vents, boards, pole, lamps):
        part(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    sheen.under(STORM, PANEL)
    return camera
