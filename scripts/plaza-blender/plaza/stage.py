"""The runway's stage and catwalk: lacquered boards in a gilt edge, an inlaid
star, a carpet down the catwalk, a front of panels with its bulbs. People walk
on it without rising on the map, so its top is modeled where they are drawn:
`HIGH` px up and as many px nearer to us."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import place
from kinds import LITTLE

from . import palette as P
from .boxes import box
from .ovals import band
from .stones import lay as tile

HIGH = 18            # px: the front's height
BOARD = (11, 90)     # a floor board: deep, long
GAP = 0.18           # px on each side of a joint
CARPET = 40          # how wide
STEPS = (30, 90)     # from either end of the stage's front
STAR = (70, 35)      # the ring round the star, across and down
GILT = 3             # the edge's width


def footprint(layout):
    """Everything of it on the ground, as it is seen: x0, x1, y0, y1."""
    stage, walk = layout["stage"], layout["walk"]
    front = stage["y1"] + HIGH
    return [(stage["x0"], stage["x1"], stage["y0"], front), (walk["x0"], walk["x1"], walk["y0"], walk["y1"] + HIGH),
            (stage["x0"] + STEPS[0], stage["x0"] + STEPS[1], front, front + HIGH), (stage["x1"] - STEPS[1], stage["x1"] - STEPS[0], front, front + HIGH)]


def paint(color, **how):
    return kit.hue(color, **{"rough": 0.45, "mottle": 0.04, "bump": 0.04, "worn": 0, "vary": 0, **how})


def boards(s, x0, x1, y0, y1, r):
    """A floor of long boards, no two joints in line."""
    woods = [paint(c, second=P.STAGE_GRAIN, wood=True, rough=0.30, mottle=0.05, bump=0.08) for c in P.STAGE_BOARDS]
    deep, long = BOARD
    rows = max(1, round((y1 - y0) / deep))
    for j in range(rows):
        a, b = (y0 + (y1 - y0) * k / rows for k in (j, j + 1))
        cuts = [x0] + [x for x in np.arange(x0 + (j * 53) % long, x1, long) if x0 + 12 < x < x1 - 12] + [x1]
        for u, v in zip(cuts, cuts[1:]):
            ring = np.array([(u + GAP, b - GAP), (v - GAP, b - GAP), (v - GAP, a + GAP), (u + GAP, a + GAP)]) + (0, HIGH)
            tile(s.use(woods[int(r.integers(len(woods)))]), ring, HIGH, edge=0.5, worn=0.5, deep=3)


def star(s, cx, cy):
    """Inlaid brass: five points, each half in light and half in shade."""
    for out, wide, up in ((0, 4.0, 0.5), (10, 1.5, 0.5)):
        s.use(paint(P.INLAY_RING, rough=0.35))
        band(s, (cx, cy + HIGH), (STAR[0] + out - wide / 2, (STAR[0] + out - wide / 2) / 2), (STAR[0] + out + wide / 2, (STAR[0] + out + wide / 2) / 2), HIGH + up, 128)
    point = lambda i, r, grown=0.0: (cx + math.cos(-math.pi / 2 + i * math.pi / 5) * (r + grown), cy + HIGH + math.sin(-math.pi / 2 + i * math.pi / 5) * (r + grown) * 0.5)
    at = lambda p, up: tuple(float(v) for v in place(*p, HIGH + up))
    rim = [at(point(i, 23 if i % 2 else 56, 3.2), 0.7) for i in range(10)]
    s.use(paint(P.GILT_DEEP, rough=0.4)).add([at((cx, cy + HIGH), 0.7)] + rim, [(0, 1 + (i + 1) % 10, 1 + i) for i in range(10)])
    for i in range(10):
        # The upper left of every point turns to the light.
        a, b = (point(k, 23 if k % 2 else 56) for k in (i, i + 1))
        s.use(paint(P.INLAY_LIT if i % 2 else P.INLAY, rough=0.35))
        s.add([at((cx, cy + HIGH), 1.2), at(b, 1.0), at(a, 1.0)], [(0, 1, 2)])


def front(s, x0, x1, y, bulbs=()):
    """The stage's face: a plinth, a row of sunk panels between gilt beads,
    and the bulbs in their brass cups."""
    box(s.use(paint(P.STAGE_FRONT)), (x0, x1), (y - 6, y), (0, HIGH - 0.5), 0.6)
    box(s.use(paint(P.STAGE_BOARDS[0])), (x0, x1), (y, y + 1.6), (0, 3.2), 0.6)
    for bx, py in bulbs:
        up = y - py
        cup = [float(v) for v in place(bx, y + 0.4, up)]
        s.use(paint(P.GILT, rough=0.35)).ball(cup, 0.049, (1, 0.35, 1), 3)
        s.use(paint(P.STAGE_BOARDS[0])).ball([cup[0], cup[1] - 0.010, cup[2]], 0.037, (1, 0.35, 1), 3)
        s.use(paint("#fff1c0", rough=0.25, glow=0.55)).ball([cup[0], cup[1] - 0.026, cup[2]], 0.029, (1, 0.8, 1), 3)


def gilt(s, points):
    """The bright edge along a line of the floor."""
    for k, ((ax, ay), (bx, by)) in enumerate(zip(points, points[1:])):
        g, top = GILT / 2, HIGH + 1.6 + 0.2 * (k % 2)   # no two share a face where they meet
        box(s.use(paint(P.GILT, rough=0.35)), (min(ax, bx) - g, max(ax, bx) + g), (min(ay, by) + HIGH - g, max(ay, by) + HIGH + g), (HIGH - 2.5, top), 0.7)


def carpet(s, cx, y0, y1):
    """A runner with a braid on either side: it falls over the catwalk's end."""
    half = CARPET / 2
    pile, rib = paint(P.CARPET, second=P.CARPET_DEEP, rough=0.95, grain=60, bump=0.3), paint(P.CARPET_LIT, rough=0.95, grain=60, bump=0.3)
    braid = paint(P.GILT, rough=0.5)
    for color, a, b, up in ((pile, -half, half, 1.3), (braid, -half - 2, -half + 0.4, 1.7), (braid, half - 0.4, half + 2, 1.7)):
        box(s.use(color), (cx + a, cx + b), (y0 + HIGH, y1 + HIGH + 1.0), (HIGH - 1, HIGH + up), 0.4)
        box(s.use(color), (cx + a, cx + b), (y1 + HIGH, y1 + HIGH + up), (0.4, HIGH + up), 0.4)
    for y in np.arange(y0 + 9, y1 - 5, 16):
        box(s.use(rib), (cx - half + 6, cx + half - 6), (y + HIGH - 1, y + HIGH + 1), (HIGH, HIGH + 1.6), 0.3)


def steps(s, x0, x1, y):
    """Two low treads before the stage's front, each with a gilt nose: they
    leave its bulbs in sight."""
    for deep, up in ((18, 2.8), (9, 5.4)):
        box(s.use(paint(P.STAGE_BOARDS[1], second=P.STAGE_GRAIN, wood=True, rough=0.35)), (x0, x1), (y - 1, y + deep), (0, up), 0.6)
        box(s.use(paint(P.GILT, rough=0.35)), (x0, x1), (y + deep - 1.0, y + deep + 0.3), (up - 1.2, up + 0.35), 0.3)


def lay(layout):
    stage, walk = layout["stage"], layout["walk"]
    s, r = kit.Shape("stage", 14), np.random.default_rng(17)
    x0, x1, y0, y1 = (stage[k] for k in ("x0", "x1", "y0", "y1"))
    w0, w1, _, end = (walk[k] for k in ("x0", "x1", "y0", "y1"))
    bed = paint(P.STAGE_GRAIN)
    box(s.use(bed), (x0, x1), (y0 + HIGH, y1 + HIGH - 4), (0, HIGH - 1.5))
    box(s.use(bed), (w0, w1), (y1, end + HIGH - 4), (0, HIGH - 1.5))
    boards(s, x0, x1, y0, y1, r)
    boards(s, w0, w1, y1, end, r)
    star(s, (x0 + x1) / 2, (y0 + y1) / 2 + 4)
    front(s, x0, x1, y1 + HIGH, layout["stageBulbs"])
    front(s, w0, w1, end + HIGH)
    gilt(s, [(x0, y0), (x1, y0), (x1, y1), (w1, y1), (w1, end), (w0, end), (w0, y1), (x0, y1), (x0, y0)])
    carpet(s, (w0 + w1) / 2, y1 - GILT / 2, end)
    for a, b in ((x0 + STEPS[0], x0 + STEPS[1]), (x1 - STEPS[1], x1 - STEPS[0])):
        steps(s, a, b, y1 + HIGH)
    for bx, by in layout["walkBulbs"]:
        at = [float(v) for v in place(bx, by + HIGH, HIGH)]
        s.use(paint(P.GILT, rough=0.35)).ball(at, 0.044, (1, 1.5, 0.35), 3)
        s.use(paint("#ffb0dc", rough=0.25, glow=0.40)).ball([at[0], at[1], at[2] + 0.014], 0.027, (1, 1.3, 1), 3)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
