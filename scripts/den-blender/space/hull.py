"""The bridge itself: hull plates between steel ribs, a strip of light with a
gold edge round the room, darker plates under it, two pipes under a ceiling of
plates on beams with two strips of light in it. The ribs stand as far to the
left of the room's axis as to the right."""
import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LAMP, PAVING, THING
from kit import Shape
from outlines import round_the_hole
from pictures import places
from room import FOOT_ROW, MIDDLE, UNIT, WALL, on_wall, up
from woodwork import CEILING_FRONT, SIDE, along_the_wall, beams, molding

from . import palette as P

_PLACES = places("space")
PORTS, STRIP, PIPE = _PLACES["ports"], _PLACES["strip"]["y"], _PLACES["pipe"]["y"]
HEAD = 92.0                       # the row where the ceiling meets the wall
CEILING = up(HEAD)
DADO = STRIP + 16                 # the darker plates begin here
SEAMS = (-620, -500, -396, -214, -24, 240, 258, 526, 696, 904, 1148, 1310, 1416, 1566, 1742, 1918, 2040, 2200)
RIBS = (-396, -214, 258, 696, 904, 1148, 1566, 1742, 1918)
HOLE = 16.0                       # the hole in the hull is so much wider than the glass


def _hole_in(a, b):
    """The porthole in the plates from a to b."""
    return next((p for p in PORTS if a < p["x"] < b), None)


def _round_a_porthole(port, a, b, top, foot):
    """What its hole leaves of the plate from a to b, in two halves."""
    hole = port["x"], port["y"], port["r"] + HOLE
    return round_the_hole(*hole, a, port["x"], top, foot) + round_the_hole(*hole, port["x"], b, top, foot)


def plates():
    s = on_wall("hull", 0, 0, 1)
    z = lambda ring: [(u, -row) for u, row in ring]
    for k, (a, b) in enumerate(zip(SEAMS, SEAMS[1:])):
        port = _hole_in(a, b)
        s.use(P.seam())
        behind = _round_a_porthole(port, a, b, HEAD - 8, STRIP) if port else [[(a, STRIP), (b, STRIP), (b, HEAD - 8), (a, HEAD - 8)]]
        for ring in behind:
            s.slab(z(ring), 5, 9)
        s.use(P.hull(k))
        if port:
            for ring in _round_a_porthole(port, a + 1.5, b - 1.5, HEAD - 6, STRIP - 10):
                s.slab(z(ring), 0, 5)
            continue
        cut = (196, 284, 232, 262)[k % 4]  # where its two plates meet
        for top, foot, tone in ((HEAD - 6, cut, k), (cut, STRIP - 10, k + 1)):
            s.use(P.hull(tone)).box(((a + b) / 2, 3, -(top + foot) / 2), (b - a - 3, 6, foot - top - 3), 1.6)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = on_wall("low-hull", 0, 0, 2)
    s.use(P.seam()).box((MIDDLE, 7, -(DADO + FOOT_ROW) / 2), (2 * SIDE / UNIT, 4, FOOT_ROW - DADO + 16), 0)
    s.use(P.low_hull())
    wide = 120
    for i in range(-11, 11):
        s.box((MIDDLE + (i + 0.5) * wide, 2, -(DADO + FOOT_ROW - 22) / 2), (wide - 3, 8, FOOT_ROW - 22 - DADO - 3), 1.6)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def rivets():
    """In the plates' corners, clear of the portholes' flanges."""
    s = on_wall("rivets", 0, 0, 3).use(P.steel())
    for a, b in zip(SEAMS, SEAMS[1:]):
        port = _hole_in(a, b)
        for u in (a + 11, b - 11):
            for row in (152, 246, 350):
                if b - a > 40 and not (port and np.hypot(u - port["x"], row - port["y"]) < port["r"] + 34):
                    s.ball((u, -0.4, -row), 2.5, (1, 0.6, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def ribs():
    s = on_wall("ribs", 0, 0, 4)
    for u in RIBS:
        s.use(P.dark_steel()).box((u, -4, -(HEAD - 4 + FOOT_ROW) / 2), (22, 13.4, FOOT_ROW - HEAD + 4), 2)
        s.use(P.steel()).box((u, -11, -(HEAD - 4 + FOOT_ROW) / 2), (11, 4, FOOT_ROW - HEAD + 2), 1)
        for row in (160, 262, 352, 424):
            s.use(P.dark_steel()).box((u, -12, -row), (20, 6, 12), 1.2)
            s.use(P.steel()).ball((u, -15.4, -row), 2.4, (1, 0.6, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def strip():
    """Warm light between two gold rails; the Lobby breathes over it."""
    for name, row in (("upper-rail", STRIP - 9), ("lower-rail", STRIP + 11)):
        molding(name, P.plain(P.GOLD, second="#d69f38", worn=0.25), row, [(0, -3), (6, -3), (8, -1), (8, 2), (6, 4), (0, 4)][::1])
    molding("light-strip", P.shining("#ffd98c", 0.62), STRIP + 1, [(2, -8), (4, -5), (4, 5), (2, 8)], index=LAMP)
    molding("skirting", P.dark_steel(), FOOT_ROW, [(10, -1), (10, 14), (7, 18), (0, 20)])
    s = on_wall("floor-lights", 0, FOOT_ROW - 8, 5, out=10).use(P.shining("#ffd678", 1.1))
    for k in range(-22, 23):
        u = MIDDLE + k * 52
        if all(abs(u - rib) > 20 for rib in RIBS):
            s.box((u, -0.5, 0), (14, 2, 4.4), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def pipes():
    """The upper one has a slot along its front where the Lobby's light runs."""
    s = on_wall("pipes", 0, 0, 6)
    x0, x1 = MIDDLE - SIDE / UNIT, MIDDLE + SIDE / UNIT
    s.use(P.steel()).tube([(x0, -14, -PIPE), (x1, -14, -PIPE)], 9, 24)
    s.use(P.black_glass("#232849")).box((MIDDLE, -22, -PIPE), (x1 - x0, 4, 6.4), 0.6)
    s.use(P.plain("#c98a5c", second="#b37648", rough=0.4, metal=0.35)).tube([(x0, -11, -PIPE - 17), (x1, -11, -PIPE - 17)], 5, 18)
    for u in _PLACES["pipe"]["straps"]:  # the Lobby's light runs behind them
        s.use(P.dark_steel()).box((u, -12, -PIPE - 9), (17, 26, 38), 2)
        s.use(P.steel())
        for row in (-4, 22):
            s.ball((u, -25.4, -PIPE - row + 0), 2.4, (1, 0.6, 1), 2)
    for u in (-180, 80, 400, 800, 1200, 1540, 1760):  # where two lengths are joined
        s.use(P.steel()).tube([(u - 4, -14, -PIPE), (u + 4, -14, -PIPE)], 11, 24)
        s.use(P.black_glass("#232849")).box((u, -24.3, -PIPE), (8.4, 2, 6.4), 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def valve():
    """The red wheel on the lower pipe."""
    s = on_wall("valve", 1210, PIPE + 17, 7)
    s.use(P.steel()).tube([(0, -12, 0), (0, -27, 0)], 3.4, 12)
    s.use(P.plain(P.HOT, second="#b92a3c", worn=0.25))
    s.tube([(11 * np.cos(a), -27, 11 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 33)], 2.5, 10)
    for k in range(2):
        a = np.pi * (k / 2 + 0.25)
        s.tube([(-11 * np.cos(a), -27, -11 * np.sin(a)), (11 * np.cos(a), -27, 11 * np.sin(a))], 1.7, 8)
    s.use(P.brass()).ball((0, -29, 0), 3.6, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ceiling():
    """Plates between the beams, and two strips of light that run toward us,
    one to each side of the axis."""
    s = Shape("ceiling", 8)
    long, far = 1.15, WALL + 0.1
    s.use(P.seam()).box((0, (WALL + CEILING_FRONT) / 2, CEILING + 0.06), (2 * SIDE, WALL - CEILING_FRONT + 0.4, 0.02), 0)
    k = 0
    while far > CEILING_FRONT:
        for i in range(-10, 10):
            s.use(P.overhead((i + k) % 2)).box(((i + 0.5) * 1.05, far - long / 2, CEILING + 0.02), (1.05 - 0.018, long - 0.018, 0.04), 0.008)
        far -= long
        k += 1
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-plates"
    beams(CEILING, [i * 2.1 for i in range(-5, 6)], 0.15, 0.17, lambda k: P.dark_steel())
    for side in (-1, 1):
        x, mid, deep = side * 1.05, (WALL - 0.5 + CEILING_FRONT) / 2, WALL - 0.5 - CEILING_FRONT
        s = Shape("strip-light", 9)
        s.use(P.dark_steel()).box((x, mid, CEILING - 0.02), (0.24, deep, 0.06), 0.008)
        n = 8
        for k in range(n):  # panes with a bar between two
            s.use(P.shining("#b9d0ee", 0.42)).box((x, CEILING_FRONT + deep * (k + 0.5) / n, CEILING - 0.052), (0.14, deep / n - 0.07, 0.012), 0.003)
        kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-strip-light"
    s = Shape("ceiling-edge", 10).use(P.dark_steel())
    along_the_wall(s, [(0, up(HEAD + 7)), (9, up(HEAD + 7)), (12, up(HEAD + 3)), (12, up(HEAD - 4))])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def vents():
    """Slatted grilles where the wall is bare."""
    s = on_wall("vents", 0, 0, 11)
    for u, row in ((1496, 196), (1654, 176), (1980, 330)):
        s.use(P.dark_steel()).box((u, -2, -row), (84, 6, 44), 1.5)
        s.use(P.black_glass("#20244a")).box((u, -4.6, -row), (74, 3, 34), 0.5)
        s.use(P.steel())
        for k in range(5):
            s.box((u, -6.4, -row + 13 - 6.5 * k), (74, 4, 2.2), 0.4, (0.5, 0, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (plates, rivets, ribs, strip, pipes, valve, ceiling, vents):
        thing()
