"""The Coliseum at the end of the Vale's road: the world map's own (sandstone,
two rows of arches, a pale rim, gold and blue flags), close enough to see its
stones. Built round its middle at size 1; the gate looks along `GATE`.
"""
import math

from kit import TAU, Shape, painted

from . import palette as P
from .props import cloth, iron, stone, wood

# The gate faces us, a little to the right, toward the road.
GATE = -math.acos(0.6)
BAYS = 26
# Its two storeys: outer radius, foot, arch springing, top, half an arch's width.
STOREYS = ((2.16, 0.16, 0.56, 0.98, 0.150), (2.08, 1.08, 1.38, 1.72, 0.135))
DEEP = 0.34
RIM = 1.90
POLE = 0.36  # its flags stand this far over the rim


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


def cornice(s, r, z, out, tall):
    s.use(trim()).lathe([(r - 0.05, z), (r + out * 0.45, z), (r + out * 0.5, z + tall * 0.3), (r + out, z + tall * 0.55), (r + out, z + tall), (r - 0.06, z + tall + 0.012)], 208, close=False)


def bowl(s):
    """What shows over the rim: rows of seats going down to the sand."""
    s.use(masonry(1.80))
    profile, r, z = [(1.90, RIM + 0.02), (1.80, RIM + 0.02), (1.80, RIM - 0.34)], 1.80, RIM - 0.34
    for _ in range(9):
        r -= 0.095
        profile.append((r, z))
        z -= 0.10
        profile.append((r, z))
    s.use(painted("coliseum-seats", "#e2c795", second="#cfae7a", mottle=0.12, grain=22, worn=0.3, vary=0))
    s.lathe(profile, 160, smooth=False, close=False)
    s.use(painted("coliseum-sand", "#ecd6a0", mottle=0.1, worn=0, vary=0)).lathe([(r, z), (0.01, z)], 64, close=False)
    s.use(shade())
    for i in range(16):  # the ways in, high in the back wall
        a = (i + 0.5) * TAU / 16
        w, c = 0.075, (RIM - 0.32, RIM - 0.16)
        pts = [(-w, c[0]), (w, c[0]), (w, c[1])] + [(w * math.cos(k * math.pi / 6), c[1] + w * math.sin(k * math.pi / 6)) for k in range(1, 6)] + [(-w, c[1])]
        s.add([on(1.795, a + u / 1.8, h) for u, h in pts], [tuple(range(len(pts)))])
    s.use(painted("coliseum-aisle", "#c9a672", worn=0, vary=0))
    for i in range(16):  # stairs between the blocks of seats
        a = i * TAU / 16
        for k in range(9):
            q = 1.80 - 0.095 * k
            s.box(on(q - 0.05, a, RIM - 0.34 - 0.10 * k + 0.0), (0.10, 0.07, 0.09), 0.004, (0, 0, a))


def flag(s, a, colour):
    """A pennant on the rim, all blown the same way."""
    x, y, _ = on(1.98, a, 0)
    z0, z1 = RIM, RIM + POLE
    s.use(wood(2)).tube([(x, y, z0), (x, y, z1)], 0.014, 7)
    s.use(painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).ball((x, y, z1 + 0.015), 0.028, n=2)
    us = [i / 8 for i in range(9)]
    row = lambda v: [(x + 0.012 + 0.36 * u, y + 0.030 * math.sin(u * 6 + a * 3), z1 - 0.03 - 0.03 * u - (0.20 * v if u < 1 else 0.10) * (1 - 0.45 * u) - 0.012 * math.sin(u * 6 + a)) for u in us]
    s.use(cloth(colour)).sheet([row(1), row(0.5), row(0)])


def banner(s, a, r, top, wide, drop, colour, trim_colour):
    """A long cloth hung on the wall between two arches."""
    p = lambda u, z, d: on(r + d, a + u / r, z)
    C = 6
    rows = []
    for j in range(8):
        v = j / 7
        rows.append([p((i / C - 0.5) * wide, top - drop * v - (0.09 * (1 - abs(i / C * 2 - 1)) * -1 if j == 7 else 0), 0.118 + 0.012 * math.sin(i * 2.1 + v * 3)) for i in range(C + 1)])
    s.use(cloth(colour)).sheet(rows[::-1])
    s.use(cloth(trim_colour))
    s.sheet([[p(-wide / 2, top - 0.055, 0.136), p(wide / 2, top - 0.055, 0.136)], [p(-wide / 2, top - 0.02, 0.136), p(wide / 2, top - 0.02, 0.136)]])
    s.use(wood(2)).tube([p(-wide * 0.62, top + 0.005, 0.112), p(wide * 0.62, top + 0.005, 0.112)], 0.015, 7)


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
    gold = painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)
    s.use(gold).move((2.10 * math.cos(GATE), 2.10 * math.sin(GATE), 0), (0, 0, GATE + math.pi / 2))
    # a round shield over the arch, laurel-ringed
    k = [(0.105 * math.cos(t * TAU / 28), front - 0.02 - 0.15 + 0.0, H + 0.28 + 0.105 * math.sin(t * TAU / 28)) for t in range(29)]
    face = 0.06 - 0.23 - 0.02
    s.tube([(x, face - 0.012, z) for x, _, z in k], 0.017, 7)
    s.use(cloth(P.RED_CLOTH)).add([(x * 0.95, face - 0.006, H + 0.28 + (z - H - 0.28) * 0.95) for x, _, z in k[:-1]], [tuple(range(28))])
    # its sign: a curl of golden fleece
    curl = [(0.070 * (1 - t / 34) * math.cos(t * 0.42), face - 0.018, H + 0.28 + 0.070 * (1 - t / 34) * math.sin(t * 0.42)) for t in range(31)]
    s.use(gold).tube(curl, 0.0105, 6)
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
            if not by_gate:
                bay(s, a, storey, half[n])
            m = a + math.pi / BAYS
            if not (n == 0 and i in (0, BAYS - 1)):
                half_column(s, m, storey)
    cornice(s, 2.16, 0.98, 0.085, 0.10)
    cornice(s, 2.08, 1.72, 0.075, 0.09)
    s.use(masonry(2.03)).lathe([(2.03, 1.80), (2.03, RIM - 0.06)], 208, close=False)
    cornice(s, 2.03, RIM - 0.07, 0.07, 0.08)
    s.use(trim()).lathe([(2.10, RIM + 0.01), (2.09, RIM + 0.045), (1.89, RIM + 0.045), (1.88, RIM - 0.02)], 208, close=False)
    bowl(s)
    for i in range(13):
        flag(s, GATE + (i + 0.5) * TAU / 13, (P.GOLD_CLOTH, P.BLUE_CLOTH)[i % 2])
    step = TAU / BAYS
    # only where the wall faces us: seen edge-on, a banner parts from it
    for i, colour, edge in ((-5.5, P.GOLD_CLOTH, P.CREAM), (-3.5, P.BLUE_CLOTH, P.GOLD_CLOTH), (-1.5, P.GOLD_CLOTH, P.CREAM), (1.5, P.BLUE_CLOTH, P.GOLD_CLOTH)):
        banner(s, GATE + i * step, 2.16, 1.66, 0.23, 0.92, colour, edge)
    gate(s)
    return s.mesh()
