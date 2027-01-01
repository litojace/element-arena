"""The playroom's back wall: striped paper with stars and clouds up to a white
rail, soft blue above it; two curtained windows, each as far from the court's
middle as the other; bunting, a mobile, a drawing and a kite."""
import math

import numpy as np

from kinds import GROUND

from . import palette as P
from . import window_view
from .build import Toy
from .shelf import WALL

LEFT, RIGHT, HIGH = -860, 2460, 560   # how far it goes (px)
STRIPE = 46
RAIL = 272                            # px up to the white rail the bunting hangs from
WINDOWS = (250, 550), (1050, 1350)    # their openings; air.py's light comes from these
SILL, HEAD = 98, 210                  # px up
DRAWING, KITE = (98, 178), (1502, 196)   # their middles: px across, and up
PAPER, PAPER_TOO, LINE = "#f3e6d3", "#ead6bf", "#c9d6c6"
ABOVE = "#bfd6de"
CURTAIN, CURTAIN_DARK = "#e9a79f", "#d98b86"


def _solid(t, x0, x1, up0, up1, out, thick=2.0, round=0.004):
    """A flat piece on the wall, its face `out` px nearer than the wall's."""
    return t.box(x0, x1, WALL + out - thick, WALL + out, up0, up1, round)


def paper():
    """Stripes to the rail, one of them in the very middle, and the paint above."""
    t = Toy("paper")
    openings = [(a - 2, b + 2) for a, b in WINDOWS]
    n0, n1 = math.floor((LEFT - 800) / STRIPE), math.ceil((RIGHT - 800) / STRIPE)
    for k in range(n0, n1 + 1):
        x0, x1 = 800 + (k - 0.5) * STRIPE, 800 + (k + 0.5) * STRIPE
        t.use(P.on_wall((PAPER, PAPER_TOO)[k % 2]))
        # A stripe runs past a window above and below it.
        cuts = [max(x0, min(x1, e)) for o in openings for e in o]
        edges = sorted({x0, x1, *cuts})
        for a, b in zip(edges, edges[1:]):
            open_here = any(o[0] <= (a + b) / 2 <= o[1] for o in openings)
            for u0, u1 in (((0, SILL), (HEAD, RAIL)) if open_here else ((0, RAIL),)):
                _solid(t, a, b, u0, u1, 0, round=0)
    t.use(P.on_wall(ABOVE))
    _solid(t, LEFT, RIGHT, RAIL, HIGH, 0, round=0)
    t.stand(GROUND).visible_shadow = False
    marks = Toy("paper-marks")
    # No mark half behind a curtain, the drawing or the kite.
    taken = [(a - 46, b + 46, SILL - 16, HEAD + 30) for a, b in WINDOWS] + [(x - 66, x + 66, 100, 240) for x in (DRAWING[0], KITE[0])]
    clear = lambda x, up, r: all(not (a - r < x < b + r and u0 - r < up < u1 + r) for a, b, u0, u1 in taken)
    for k in range(n0, n1 + 1):
        x = 800 + k * STRIPE
        if LEFT < x < RIGHT:
            marks.use(P.on_wall(LINE))
            for s in (-1, 1):
                e = x + s * (STRIPE / 2 - 2.5)
                if k % 2 == 0 and all(not (a - 2 < e < b + 2) for a, b in WINDOWS):
                    _solid(marks, e - 0.8, e + 0.8, 0, RAIL, 0.3, 1, 0)
        for j in range(4):
            up = 104 + j * 46 + (k % 2) * 23
            if k % 2 == 0 and up < RAIL - 14 and clear(x, up, 6):
                marks.use(P.on_wall("#eec878")).front("star", x, WALL + 0.5, up, 5.4, 0.8)
            elif k % 4 == 1 and up < RAIL - 14 and clear(x, up, 12):
                marks.use(P.on_wall("#fbf5ea"))
                for i, (dx, du, r) in enumerate(((-7, 0, 5.2), (0, 2.6, 7), (7.5, 0, 5.6))):
                    marks.disc(x + dx, WALL + 0.5 + i * 0.02, up + du, r, 0.8, 24)
    # Above the rail, pale stars in even rows.
    marks.use(P.on_wall("#eef4f4"))
    for j in range(4):
        for k in range(-18, 19):
            x = 800 + (k + (j % 2) / 2) * 92
            if LEFT < x < RIGHT:
                marks.front("star", x, WALL + 0.5, RAIL + 52 + j * 54, 6.5 if (k + j) % 2 else 4.5, 0.8)
    marks.stand(GROUND).visible_shadow = False


def rail():
    t = Toy("rail")
    white = P.white_wood()
    t.use(white)
    _solid(t, LEFT, RIGHT, RAIL - 4, RAIL + 7, 5, 5, 0.02)
    _solid(t, LEFT, RIGHT, RAIL + 7, RAIL + 11, 8, 8, 0.02)
    # The skirting, seen where no shelf stands before it.
    _solid(t, LEFT, RIGHT, 0, 17, 5, 5, 0.03)
    t.stand().visible_shadow = False


def window(n, x0, x1):
    mid, white = (x0 + x1) / 2, P.white_wood()
    window_view.pane(f"view-{n}", x0, x1, WALL - 7, SILL - 6, HEAD + 4, n)
    t = Toy(f"window-{n}")
    t.use(white)
    for a, b, u0, u1, out in ((x0 - 13, x0 + 3, SILL - 4, HEAD + 12, 5), (x1 - 3, x1 + 13, SILL - 4, HEAD + 12, 5), (x0 - 13, x1 + 13, HEAD - 2, HEAD + 13, 6)):
        _solid(t, a, b, u0, u1, out, 12, 0.02)
    _solid(t, mid - 3.5, mid + 3.5, SILL, HEAD, 1, 7, 0.014)
    up = SILL + (HEAD - SILL) * 0.60
    _solid(t, x0, x1, up - 2.6, up + 2.6, 0.5, 6, 0.014)
    # The sill stands out over the shelf; the board under it, and a potted plant.
    _solid(t, x0 - 15, x1 + 15, SILL - 7, SILL + 1, 7, 14, 0.02)
    pot = x0 + 62 if n == 0 else x1 - 62
    t.use(P.paint(P.PEACH)).turned([(7.5, 0), (10, 11), (11.2, 11.4), (11.2, 14.5), (9.4, 14.6)], pot, WALL + 1, SILL + 1)
    t.use(P.felt(P.LEAF, P.LEAF_LIT))
    for k in range(9):
        a = (k - 4) * 0.33
        t.rod([(pot + 2 * a, WALL + 1, SILL + 14), (pot + 10 * a, WALL + 2, SILL + 24 - abs(a) * 2), (pot + 17 * a, WALL + 3, SILL + 31 - 9 * abs(a))], [2.2, 3.4, 0.6], 8)
    t.stand().visible_shadow = False
    curtains(n, x0, x1)


def curtains(n, x0, x1):
    """Two lengths of cotton on a wooden rod, each tied back at its side."""
    rod, t = HEAD + 21, Toy(f"curtains-{n}")
    t.use(P.maple()).rod([(x0 - 54, WALL + 12, rod), (x1 + 54, WALL + 12, rod)], 3.4, 14)
    for s, e in ((-1, x0), (1, x1)):
        t.use(P.maple(P.MAPLE_LIT)).ball(e + s * 58, WALL + 12, rod, 6.2)
        t.use(P.maple()).box(*sorted((e + s * 44, e + s * 47)), WALL, WALL + 13, rod - 2, rod + 2, 0.01)
        _curtain(t, e, s, rod)
    t.stand().visible_shadow = False


def _curtain(t, edge, s, rod):
    """From the rod it falls, is gathered by its tie and hangs free below."""
    foot, tie = 84, 146
    outer = edge + s * 40
    rows = []
    for up in np.linspace(rod + 3, foot, 34):
        # How wide it is at each height: full at the rod, drawn in at the tie.
        if up > tie:
            u = (rod + 3 - up) / (rod + 3 - tie)
            wide = 74 * (1 - u ** 1.7) + 21 * u ** 1.7
        else:
            wide = 21 + 15 * ((tie - up) / (tie - foot)) ** 0.7
        row = []
        for v in np.linspace(0, 1, 49):
            fold = math.sin(v * math.tau * 5.0) * (0.7 + 1.5 * wide / 74)
            row.append(t.at(outer - s * v * wide, WALL + 11 + fold, up))
        rows.append(row if s < 0 else row[::-1])
    t.use(P.on_wall(CURTAIN, CURTAIN_DARK, glow=0.16))
    t.s.sheet(rows[::-1])
    t.use(P.paint(P.BUTTER)).rod([(outer + s * 3, WALL + 8, tie + 1), (outer - s * 4, WALL + 16, tie - 1), (outer - s * 12, WALL + 17, tie), (outer - s * 23, WALL + 15, tie + 3)], 2.6, 10)


def bunting():
    """Flags on a cord that hangs from hooks in the rail: the same sag each
    span, a hook in the court's middle."""
    t, span, tones = Toy("bunting"), 400, (P.BUTTER, P.SKY, P.MINT, P.LILAC, P.PEACH, P.CORAL)
    hang = lambda u: RAIL - 3 - 15 * (1 - (2 * u - 1) ** 2)
    k = 0
    for x0 in range(800 - 4 * span, 800 + 4 * span, span):
        t.use(P.maple()).rod([(x0 + span * u, WALL + 9, hang(u)) for u in np.linspace(0, 1, 25)], 0.9, 6)
        t.use(P.brass()).ball(x0, WALL + 9, RAIL - 3, 3)
        for j in range(8):
            u = (j + 0.5) / 8
            x, up = x0 + span * u, hang(u)
            lean = (hang(u + 0.04) - hang(u - 0.04))
            (ax, ay, az), (_, by, _) = t.at(x, WALL + 9.6, up), t.at(x, WALL + 8.6, up)
            ring = [(ax - 0.13, az - lean / 2 / 76 * 0.8), (ax, az - 24 / 76), (ax + 0.13, az + lean / 2 / 76 * 0.8)]
            t.use(P.felt(P.PAINT[tones[k % 6]][0], bump=0.1))
            t.s.slab(ring, ay, by)
            k += 1
    t.stand().visible_shadow = False


def mobile():
    """In the middle, from a hook in the rail: two arms, five shapes."""
    t, y = Toy("mobile"), WALL + 15
    t.use(P.brass()).rod([(800, WALL, RAIL + 2), (800, y, RAIL + 3), (800, y, RAIL - 2)], 1.6, 8)
    arm = RAIL - 44
    t.use(P.coat("#8c6a48")).rod([(800, y, RAIL - 2), (800, y, arm)], 0.7, 6)
    t.use(P.maple()).rod([(800 - 74, y, arm - 5), (800 - 37, y, arm - 0.5), (800, y, arm), (800 + 37, y, arm - 0.5), (800 + 74, y, arm - 5)], 1.9, 10)
    for dx, long, kind, n in ((-70, 34, "star", P.BUTTER), (-35, 56, "moon", P.LILAC), (0, 38, "circle", P.SKY), (35, 56, "star", P.CORAL), (70, 34, "heart", P.MINT)):
        top = arm - (5 if abs(dx) > 50 else 0.5 if dx else 0)
        t.use(P.coat("#8c6a48")).rod([(800 + dx, y, top), (800 + dx, y, top - long)], 0.6, 6)
        t.use(P.on_wall(P.PAINT[n][0], glow=0.18)).front(kind, 800 + dx, y + 1.5, top - long - 8, 11, 3)
    t.stand().visible_shadow = False


def drawing(x, up):
    """A child's crayon drawing in a thin wooden frame: a house, a sun, two
    friends and the grass."""
    t, wide, tall = Toy("drawing"), 58, 46
    y = WALL + 2
    _solid(t.use(P.on_wall("#fdf8ec")), x - wide, x + wide, up - tall, up + tall, 1.6, 1.4, 0.002)
    line = lambda n, pts, r=1.5: t.use(P.on_wall(P.PAINT[n][0], glow=0.18)).rod([(x + a, y, up + b) for a, b in pts], r, 6)
    ring = lambda cx, cu, r, k=18: [(cx + r * math.cos(a), cu + r * 0.76 * math.sin(a)) for a in np.linspace(0, math.tau, k)]
    line(P.BUTTER, ring(-36, 24, 10))
    for a in np.arange(8) * math.pi / 4:
        line(P.BUTTER, [(-36 + 14 * math.cos(a), 24 + 11 * math.sin(a)), (-36 + 19 * math.cos(a), 24 + 15 * math.sin(a))])
    line(P.CORAL, [(4, -26), (4, 2), (40, 2), (40, -26), (4, -26)])
    line(P.CORAL, [(-1, 2), (22, 22), (45, 2)])
    line(P.CORAL, [(17, -26), (17, -12), (27, -12), (27, -26)])
    for a in (-38, -18):
        line(P.SKY, ring(a, -4, 5, 12))
        line(P.SKY, [(a, -8), (a, -19), (a - 5, -28)])
        line(P.SKY, [(a, -19), (a + 5, -28)])
    line(P.SKY, [(-47, -12), (-38, -13), (-28, -13), (-18, -13), (-9, -12)])
    line(P.MINT, [(-52 + 5.2 * k, -35 + (3 if k % 2 else -2)) for k in range(21)])
    t.use(P.maple())
    for s in (-1, 1):
        _solid(t, *sorted((x + s * wide, x + s * (wide + 5))), up - tall - 4, up + tall + 4, 4, 4, 0.012)
        _solid(t, x - wide - 5, x + wide + 5, *sorted((up + s * tall, up + s * (tall + 4))), 4, 4, 0.012)
    t.stand().visible_shadow = False


def kite(x, up):
    """Hung on a peg by its top: four cloths on a cross of sticks, and its tail."""
    t, y = Toy("kite"), WALL + 4
    top, low, side, mid = up + 46, up - 42, 34, up + 14
    t.use(P.brass()).ball(x, WALL + 5, top + 5, 3)
    t.use(P.coat("#8c6a48")).rod([(x, WALL + 5, top + 5), (x, y, top)], 0.8, 6)
    for n, pts in ((P.MINT, ((0, top), (-side, mid), (0, mid))), (P.BUTTER, ((0, top), (0, mid), (side, mid))), (P.CORAL, ((-side, mid), (0, low), (0, mid))), (P.SKY, ((0, mid), (0, low), (side, mid)))):
        (ax, ay, _), (_, by, _) = t.at(x, y, 0), t.at(x, y - 1.2, 0)
        t.use(P.on_wall(P.PAINT[n][0], glow=0.18))
        t.s.slab([(ax + a / 100, b / 76) for a, b in pts], ay, by)
    t.use(P.maple()).rod([(x, y + 1, top), (x, y + 1, low)], 1.3, 8).rod([(x - side, y + 1, mid), (x + side, y + 1, mid)], 1.3, 8)
    tail = [(x + 9 * math.sin(k * 0.95) * min(1, k / 3), y + 1, low - k * 5.2) for k in range(9)]
    t.use(P.coat("#8c6a48")).rod(tail, 0.8, 6)
    for k, n in ((2, P.LILAC), (5, P.BUTTER), (8, P.CORAL)):
        a, _, u = tail[k]
        t.use(P.on_wall(P.PAINT[n][0], glow=0.18))
        for s in (-1, 1):
            (ax, ay, az), (_, by, _) = t.at(a, y + 2, u), t.at(a, y + 1, u)
            ring = [(ax, az), (ax + s * 0.08, az - 0.055), (ax + s * 0.08, az + 0.055)]
            t.s.slab(ring if s > 0 else ring[::-1], ay, by)
    t.stand().visible_shadow = False


def stand():
    paper()
    rail()
    for n, (x0, x1) in enumerate(WINDOWS):
        window(n, x0, x1)
    bunting()
    mobile()
    drawing(*DRAWING)
    kite(*KITE)
