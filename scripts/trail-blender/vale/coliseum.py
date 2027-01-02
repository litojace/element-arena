"""Cragmuff's Coliseum at the end of the Vale's road: the world map's own
(sandstone, two rows of arches, a pale rim), as old as the ring its raid is
fought in (scripts/court-blender/raid_coliseum): the upper arches are down in
places, grass on what is left, the ram's gilt horns over the gate and its teal
cloth on the wall. Built round its middle at size 1; the gate looks along
`GATE`.
"""
import math

import numpy as np
from kit import TAU, Shape, painted

from . import palette as P
from .props import iron, stone, wood

# The gate faces us, a little to the right, toward the road.
GATE = -math.acos(0.6)
BAYS = 26
# Its two storeys: outer radius, foot, arch springing, top, half an arch's width.
STOREYS = ((2.16, 0.16, 0.56, 0.98, 0.150), (2.08, 1.08, 1.38, 1.72, 0.135))
DEEP = 0.34
RIM = 1.90
POLE = 0.36  # its flags stand this far over the rim
# Where the upper storey has come down: from which bay to which, the gate's
# being 0. There the first rows of seats are gone with it.
DOWN = ((2.5, 6.5), (11.5, 14.5), (-8.5, -5.5))
LOST_ROWS = 4
# The raid's own: gilt horns, amber, teal cloth with a line of gold.
GILT, GILT_DARK, TEAL, TEAL_DARK, TEAL_LINE = "#e0a236", "#8d5a18", "#3f8a80", "#2c645f", "#e2bd6a"


def angle(bay):
    return GATE + bay * TAU / BAYS


def stands(a):
    """Whether the upper storey still stands at this angle."""
    bay = ((a - GATE) / TAU * BAYS + BAYS / 2) % BAYS - BAYS / 2
    return not any(lo < b < hi for lo, hi in DOWN for b in (bay, bay + BAYS))


def spans(down):
    """The stretches where it is down, or those where it stands: (from, to)."""
    fallen = sorted((angle(lo % BAYS), angle(lo % BAYS + hi - lo)) for lo, hi in DOWN)
    return fallen if down else [(b, c if c > b else c + TAU) for (_, b), (c, _) in zip(fallen, fallen[1:] + fallen[:1])]


def swept(s, profile, a0, a1, smooth=False):
    """A profile of (radius, height) turned from one angle to another."""
    n = max(4, round((a1 - a0) / TAU * 208))
    return s.sheet([[on(r, a, z) for a in np.linspace(a0, a1, n + 1)] for r, z in profile], smooth=smooth)


def teal():
    return painted("coliseum-teal", TEAL, second=TEAL_DARK, mottle=0.12, grain=20, worn=0, vary=0)


def gold_line():
    return painted("coliseum-line", TEAL_LINE, mottle=0.08, worn=0, vary=0)


def gilt():
    return painted("coliseum-gilt", GILT, second=GILT_DARK, grain=9, rough=0.42, metal=0.2, worn=0.6, vary=0)


def masonry(r):
    return painted(f"coliseum-wall{r:.2f}", P.STONE, second="#c9a672", blocks=(0.24, 0.115, P.STONE_JOINT, r), mottle=0.13, grain=18, worn=0.4, vary=0)


def trim():
    return painted("coliseum-trim", P.STONE_LIT, second="#dcc08e", mottle=0.10, grain=20, worn=0.35, vary=0)


def shade():
    return painted("coliseum-inside", "#6d4a37", second="#543629", mottle=0.2, worn=0, vary=0)


def on(r, a, z):
    return (r * math.cos(a), r * math.sin(a), z)


def bay(s, a, storey, half):
    """One bay: the wall with an arch through it, the arch's own depth, its
    ring of stones, and the dark behind it."""
    r, foot, spring, top, w = storey
    N = 14
    sill = foot + (0.0 if storey is STOREYS[0] else 0.10)
    hole = [(-w, sill), (-w, spring)] + [(-w * math.cos(math.pi * i / N), spring + w * math.sin(math.pi * i / N)) for i in range(1, N)] + [(w, spring), (w, sill)]
    q = len(hole)
    edge = []
    for i in range(q):
        if i <= 1:
            edge.append((-half, sill if i == 0 else spring))
        elif i >= q - 2:
            edge.append((half, sill if i == q - 1 else spring))
        else:  # up the side, along the top, down again
            t = (i - 1) / (q - 3) * 2 - 1
            edge.append((max(-half, min(half, t * 1.5 * half)), top if abs(t) < 0.72 else spring + (top - spring) * (1 - abs(t)) / 0.28))
    p = lambda u, z, d=0.0: on(r - d, a + u / r, z)
    s.use(masonry(r)).sheet([[p(u, z) for u, z in hole], [p(u, z) for u, z in edge]][::-1], smooth=False)
    if sill > foot:
        s.sheet([[p(-half, foot), p(half, foot)], [p(-half, sill), p(half, sill)]], smooth=False)
    s.use(stone(1)).sheet([[p(u, z, DEEP) for u, z in hole], [p(u, z) for u, z in hole]], smooth=False)
    s.sheet([[p(-w, sill), p(w, sill)], [p(-w, sill, DEEP), p(w, sill, DEEP)]], smooth=False)
    s.use(shade()).sheet([[p(-half * 1.05, foot, DEEP), p(half * 1.05, foot, DEEP)], [p(-half * 1.05, top, DEEP), p(half * 1.05, top, DEEP)]], smooth=False)
    # the arch's stones stand a little proud, its keystone more
    s.use(trim())
    for i in range(9):
        t0, t1 = math.pi * (i + 0.06) / 9, math.pi * (i + 0.94) / 9
        lift = 0.026 if i == 4 else 0.014
        out = 1.34 if i == 4 else 1.25
        ring = [(-w * 1.0 * math.cos(t0), w * math.sin(t0)), (-w * out * math.cos(t0), w * out * math.sin(t0)), (-w * out * math.cos(t1), w * out * math.sin(t1)), (-w * math.cos(t1), w * math.sin(t1))]
        v = [p(u, spring + z, -lift) for u, z in ring] + [p(u, spring + z, 0.01) for u, z in ring]
        s.add(v, [(0, 1, 2, 3), (1, 0, 4, 5), (2, 1, 5, 6), (3, 2, 6, 7), (0, 3, 7, 4)])
    for sg in (-1, 1):  # the imposts it springs from
        v = [p(sg * w * k, spring + z, -d) for d in (0.022, -0.02) for z in (-0.035, 0.0) for k in (0.98, 1.36)]
        s.add(v, [(0, 1, 3, 2), (2, 3, 7, 6), (0, 1, 5, 4), (0, 2, 6, 4), (1, 3, 7, 5)])


def half_column(s, a, storey):
    r, foot, _, top, _ = storey
    x, y, _ = on(r + 0.012, a, 0)
    s.use(trim())
    s.lathe([(0.066, foot), (0.066, foot + 0.05), (0.050, foot + 0.07), (0.044, top - 0.10), (0.060, top - 0.055), (0.066, top)], 12, (x, y, 0))


def cornice(s, r, z, out, tall, a0=0.0, a1=TAU):
    swept(s.use(trim()), [(r - 0.05, z), (r + out * 0.45, z), (r + out * 0.5, z + tall * 0.3), (r + out, z + tall * 0.55), (r + out, z + tall), (r - 0.06, z + tall + 0.012)], a0, a1, True)


def rows_of_seats(r, z, first):
    """The seats' own line, from row `first` down to the sand."""
    profile = []
    for k in range(9):
        r -= 0.095
        if k >= first:
            profile.append((r, z))
        z -= 0.10
        if k >= first:
            profile.append((r, z))
    return profile


def bowl(s):
    """What shows over the rim: rows of seats going down to the sand."""
    seat = painted("coliseum-seats", "#e2c795", second="#cfae7a", mottle=0.12, grain=22, worn=0.3, vary=0)
    for a0, a1 in spans(down=False):
        swept(s.use(masonry(1.80)), [(1.90, RIM + 0.02), (1.80, RIM + 0.02), (1.80, RIM - 0.34)], a0, a1)
        swept(s.use(seat), [(1.80, RIM - 0.34), *rows_of_seats(1.80, RIM - 0.34, 0)], a0, a1)
    for a0, a1 in spans(down=True):
        left = rows_of_seats(1.80, RIM - 0.34, LOST_ROWS)
        swept(s.use(seat), [(2.10, 1.085), (left[0][0], 1.10), *left], a0, a1)
    r, z = rows_of_seats(1.80, RIM - 0.34, 0)[-1]
    s.use(painted("coliseum-sand", "#ecd6a0", mottle=0.1, worn=0, vary=0)).lathe([(r, z), (0.01, z)], 64, close=False)
    s.use(shade())
    for i in range(16):  # the ways in, high in the back wall
        a = (i + 0.5) * TAU / 16
        if not (stands(a - 0.06) and stands(a + 0.06)):
            continue
        w, c = 0.075, (RIM - 0.32, RIM - 0.16)
        pts = [(-w, c[0]), (w, c[0]), (w, c[1])] + [(w * math.cos(k * math.pi / 6), c[1] + w * math.sin(k * math.pi / 6)) for k in range(1, 6)] + [(-w, c[1])]
        s.add([on(1.795, a + u / 1.8, h) for u, h in pts], [tuple(range(len(pts)))])
    s.use(painted("coliseum-aisle", "#c9a672", worn=0, vary=0))
    for i in range(16):  # stairs between the blocks of seats
        a = i * TAU / 16
        for k in range(0 if stands(a) else LOST_ROWS, 9):
            q = 1.80 - 0.095 * k
            s.box(on(q - 0.05, a, RIM - 0.34 - 0.10 * k + 0.0), (0.10, 0.07, 0.09), 0.004, (0, 0, a))


def broken_ends(s):
    """Where the upper wall breaks off: its courses step down to the lower
    storey, and blocks lie on what is left and in the grass below."""
    for a0, a1 in spans(down=True):
        for a, way in ((a0, 1), (a1, -1)):
            # the wall's own thickness, and the seats', seen where they part
            side = [on(r, a, z) for r, z in [(2.08, 1.08), (2.08, 1.90), (1.80, RIM + 0.02), (1.80, RIM - 0.34), *rows_of_seats(1.80, RIM - 0.34, 0)[:2 * LOST_ROWS], (1.42, 1.08)]]
            s.use(masonry(1.80)).add(side, [tuple(range(len(side)))])
            for course in range(8):  # its courses broken off unevenly, most of them low
                z, out = 1.13 + 0.096 * course, max(0.02, 0.30 * (1 - course / 8) ** 1.6 + s.rnd.uniform(-0.05, 0.07))
                x = 0.0
                while x < out:
                    long = min(s.rnd.uniform(0.07, 0.15), out - x + 0.03)
                    m = a + way * (x + long / 2)
                    s.use(stone(s.rnd.randrange(2))).box(on(1.98 + s.rnd.uniform(-0.012, 0.012), m, z), (0.21, 2.0 * long - 0.012, 0.088), 0.014, (0, 0, m))
                    x += long
        for _ in range(int((a1 - a0) * 13)):
            a, q = s.rnd.uniform(a0 + 0.1, a1 - 0.1), s.rnd.uniform(0.045, 0.095)
            s.use(stone(s.rnd.randrange(2))).box(on(s.rnd.uniform(1.62, 2.05), a, 1.10 + q * 0.4), (q * 1.7, q * 1.3, q), 0.012, [s.rnd.uniform(-0.5, 0.5) for _ in range(3)])
        for _ in range(int((a1 - a0) * 6)):
            a, q = s.rnd.uniform(a0, a1), s.rnd.uniform(0.06, 0.13)
            s.use(stone(s.rnd.randrange(2))).box(on(s.rnd.uniform(2.46, 2.66), a, q * 0.35), (q * 1.6, q * 1.3, q), 0.014, [s.rnd.uniform(-0.5, 0.5) for _ in range(3)])


def grown_over(s):
    """Grass and small shrubs on the broken parts and along the foot."""
    tones = [painted(f"coliseum-green{k}", c, mottle=0.2, worn=0, vary=0) for k, c in enumerate((P.GRASS_LIT, "#7f9a45", "#94b052"))]
    for a0, a1 in spans(down=True):
        for _ in range(int((a1 - a0) * 16)):
            a, r = s.rnd.uniform(a0, a1), s.rnd.choice((1.50, 1.70, 1.95, 2.08))
            s.use(tones[s.rnd.randrange(3)]).ball(on(r, a, 1.10), s.rnd.uniform(0.035, 0.070), (1.2, 1.2, 0.8), 2, 0.5)
    for _ in range(34):
        a = s.rnd.uniform(0, TAU)
        if abs(math.remainder(a - GATE, TAU)) > 0.42:
            s.use(tones[s.rnd.randrange(3)]).ball(on(2.38, a, 0.04), s.rnd.uniform(0.045, 0.085), (1.3, 1.3, 0.8), 2, 0.5)


def flag(s, a):
    """A pennant on the rim, all blown the same way."""
    x, y, _ = on(1.98, a, 0)
    z0, z1 = RIM, RIM + POLE
    s.use(wood(2)).tube([(x, y, z0), (x, y, z1)], 0.014, 7)
    s.use(painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).ball((x, y, z1 + 0.015), 0.028, n=2)
    us = [i / 8 for i in range(9)]
    row = lambda v: [(x + 0.012 + 0.36 * u, y + 0.030 * math.sin(u * 6 + a * 3), z1 - 0.03 - 0.03 * u - (0.20 * v if u < 1 else 0.10) * (1 - 0.45 * u) - 0.012 * math.sin(u * 6 + a)) for u in us]
    s.use(teal()).sheet([row(1), row(0.5), row(0)])


def banner(s, a, r, top, wide, drop):
    """A long teal cloth hung on the wall between two arches, a horn's curl on it."""
    p = lambda u, z, d: on(r + d, a + u / r, z)
    C = 6
    rows = []
    for j in range(8):
        v = j / 7
        rows.append([p((i / C - 0.5) * wide, top - drop * v - (0.09 * (1 - abs(i / C * 2 - 1)) * -1 if j == 7 else 0), 0.118 + 0.012 * math.sin(i * 2.1 + v * 3)) for i in range(C + 1)])
    s.use(teal()).sheet(rows[::-1])
    s.use(gold_line())
    s.sheet([[p(-wide / 2, top - 0.055, 0.136), p(wide / 2, top - 0.055, 0.136)], [p(-wide / 2, top - 0.02, 0.136), p(wide / 2, top - 0.02, 0.136)]])
    s.tube([p(u, top - drop * 0.42 + v, 0.140) for u, v in curl(wide * 0.30, 22)], 0.011, 6)
    s.use(wood(2)).tube([p(-wide * 0.62, top + 0.005, 0.112), p(wide * 0.62, top + 0.005, 0.112)], 0.015, 7)


def curl(r, n):
    """A ram's horn, a curl and a half drawn in toward its heart: (across, up)."""
    t = np.linspace(0, 1, n)
    return [(o * math.cos(q), o * math.sin(q)) for o, q in zip(r * (1 - 0.74 * t), 0.35 + 9.0 * t)]


def gate(s):
    """The way in: a portal that stands out from the wall, two leaves of oak
    under a deep arch, and steps down to the road."""
    # built looking at -y, then turned to GATE
    s.move((2.10 * math.cos(GATE), 2.10 * math.sin(GATE), 0), (0, 0, GATE + math.pi / 2))
    front, back, w, spring, N = -0.26, 0.30, 0.34, 0.74, 20
    block = painted("coliseum-gate", P.STONE, second="#cfae7a", blocks=(0.26, 0.13, P.STONE_JOINT, 0), mottle=0.12, grain=18, worn=0.45, vary=0)
    s.use(block)
    hole = [(-w, 0.16), (-w, spring)] + [(-w * math.cos(math.pi * i / N), spring + w * math.sin(math.pi * i / N)) for i in range(1, N)] + [(w, spring), (w, 0.16)]
    q = len(hole)
    W, H = 0.60, 1.40
    edge = []
    for i in range(q):
        if i <= 1 or i >= q - 2:
            edge.append((math.copysign(W, hole[i][0]), hole[i][1]))
        else:
            t = (i - 1) / (q - 3) * 2 - 1
            edge.append((max(-W, min(W, t * 1.45 * W)), H if abs(t) < 0.70 else spring + (H - spring) * (1 - abs(t)) / 0.30))
    s.sheet([[(u, front, z) for u, z in edge], [(u, front, z) for u, z in hole]], smooth=False)
    for sg in (-1, 1):
        s.sheet([[(sg * W, front, 0.0), (sg * W, back, 0.0)], [(sg * W, front, H), (sg * W, back, H)]], smooth=False)
        s.sheet([[(sg * W, front, 0.0), (sg * w, front, 0.0)], [(sg * W, front, 0.17), (sg * w, front, 0.17)]], smooth=False)
    s.use(stone(1)).sheet([[(u, 0.0, z) for u, z in hole], [(u, front, z) for u, z in hole]], smooth=False)
    s.use(trim())
    for i in range(13):
        t0, t1 = math.pi * (i + 0.05) / 13, math.pi * (i + 0.95) / 13
        lift, out = (0.055, 1.36) if i == 6 else (0.030, 1.26)
        ring = [(-w * math.cos(t0), w * math.sin(t0)), (-w * out * math.cos(t0), w * out * math.sin(t0)), (-w * out * math.cos(t1), w * out * math.sin(t1)), (-w * math.cos(t1), w * math.sin(t1))]
        v = [(u, front - lift, spring + z) for u, z in ring] + [(u, front + 0.01, spring + z) for u, z in ring]
        s.add(v, [(0, 1, 2, 3), (1, 0, 4, 5), (2, 1, 5, 6), (3, 2, 6, 7), (0, 3, 7, 4)])
    for sg in (-1, 1):  # a column each side
        s.lathe([(0.105, 0.0), (0.105, 0.20), (0.080, 0.24), (0.072, H - 0.12), (0.095, H - 0.06), (0.105, H)], 18, (sg * 0.52, front - 0.05, 0))
    s.box((0, 0.0, H + 0.05), (1.44, 0.72, 0.10), 0.02)
    s.box((0, 0.02, H + 0.14), (1.34, 0.62, 0.09), 0.02)
    s.use(block).box((0, 0.06, H + 0.28), (1.02, 0.46, 0.22), 0.02)
    s.use(trim()).box((0, 0.05, H + 0.42), (1.14, 0.54, 0.07), 0.02)
    # the ram's two horns, big enough to read on the map, amber between them
    s.use(gilt())
    for sg in (-1, 1):
        t = np.linspace(0, 1, 40)
        path = [(sg * (0.43 + u), front - 0.10 - 0.08 * q, H + 0.20 + v) for (u, v), q in zip(curl(0.34, 40), t)]
        s.tube(path, (0.115 * (1 - 0.70 * t) * (1 + 0.08 * np.sin(t * 60))).tolist(), 10)
    s.use(painted("coliseum-amber", P.AMBER, second="#ffcf6b", rough=0.25, glow=0.2, mottle=0.1, worn=0.6))
    for x, tall, lean in ((0, 0.34, 0.0), (-0.11, 0.22, -0.4), (0.11, 0.22, 0.4)):
        s.crystal((x, front + 0.10, H + 0.37), tall * 0.25, tall, (0.1, lean, 0.3), 6)
    # the doors
    for sg in (-1, 1):
        for i in range(4):
            x0, x1 = sg * w * i / 4, sg * w * (i + 0.94) / 4
            h = lambda x: spring + math.sqrt(max(0.0, w * w - x * x)) - 0.004
            o = [(x0, 0.16), (x1, 0.16), (x1, h(x1)), (x0, h(x0))]
            s.use(wood(i % 2)).slab(o if sg > 0 else o[::-1], -0.02, 0.03)
        s.use(iron())
        for z in (0.32, 0.66):
            s.box((sg * w * 0.47, -0.030, z), (w * 0.86, 0.018, 0.040), 0.004)
            for x in (0.18, 0.5, 0.8):
                s.ball((sg * w * x, -0.044, z), 0.013, n=1)
        s.tube([(sg * 0.055 + 0.030 * math.cos(t * TAU / 12), -0.045, 0.50 + 0.030 * math.sin(t * TAU / 12)) for t in range(13)], 0.008, 6)
    s.use(stone()).box((0, -0.36, 0.10), (1.40, 0.72, 0.10), 0.018)
    s.use(trim()).box((0, -0.52, 0.055), (1.66, 0.76, 0.075), 0.018)
    s.use(stone()).box((0, -0.62, 0.015), (1.90, 0.90, 0.06), 0.018)
    s.move()


def coliseum(seed=1):
    s = Shape("coliseum", seed)
    # the podium it stands on: two steps all the way round
    s.use(stone()).lathe([(2.36, -0.1), (2.36, 0.055), (2.27, 0.06), (2.27, 0.115), (2.19, 0.12), (2.19, 0.165), (2.0, 0.17)], 208, smooth=False, close=False)
    half = [math.pi * r / BAYS for r, *_ in STOREYS]
    for i in range(BAYS):
        a = GATE + i * TAU / BAYS
        for n, storey in enumerate(STOREYS):
            by_gate = n == 0 and i in (0,)
            if not by_gate and (n == 0 or stands(a)):
                bay(s, a, storey, half[n])
            m = a + math.pi / BAYS
            if not (n == 0 and i in (0, BAYS - 1)) and (n == 0 or (stands(m - 0.02) and stands(m + 0.02))):
                half_column(s, m, storey)
    cornice(s, 2.16, 0.98, 0.085, 0.10)
    for a0, a1 in spans(down=False):
        cornice(s, 2.08, 1.72, 0.075, 0.09, a0, a1)
        swept(s.use(masonry(2.03)), [(2.03, 1.80), (2.03, RIM - 0.06)], a0, a1)
        cornice(s, 2.03, RIM - 0.07, 0.07, 0.08, a0, a1)
        swept(s.use(trim()), [(2.10, RIM + 0.01), (2.09, RIM + 0.045), (1.89, RIM + 0.045), (1.88, RIM - 0.02)], a0, a1)
    bowl(s)
    broken_ends(s)
    grown_over(s)
    for i in range(13):
        a = angle((i + 0.5) * 2)
        if stands(a - 0.1) and stands(a + 0.1):
            flag(s, a)
    for bay_at in (-3.5, -1.5, 1.5):  # where the wall faces us: seen edge-on, a banner parts from it
        banner(s, angle(bay_at), 2.16, 1.66, 0.25, 0.92)
    gate(s)
    return s.mesh()
