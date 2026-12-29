"""The Vale's things, as its layout names them (trail/paint/vale/shapes.ts):
each builder makes one kind at size 1, standing on its foot and facing us.
"""
import math

import nature
from kit import TAU, Shape, painted

from . import palette as P


# ---- what they are made of
def stone(n=0):
    return painted(f"vale-stone{n}", ("#d9bd8c", "#cdb080")[n % 2], second="#e6cf9f", mottle=0.14, grain=20, worn=0.5)


def grey():
    return painted("vale-grey", "#a79d8d", second="#8b8478", moss="#7f8f4a", mottle=0.2, grain=16, bump=0.5, worn=0.25)


def red_rock():
    return painted("vale-red", P.ROCK, second="#bf6540", strata=(P.ROCK_LIT, 9), mottle=0.18, grain=16, bump=0.6, worn=0.25)


def wood(tone=0):
    return painted(f"vale-wood{tone}", (P.WOOD, P.WOOD_LIT, P.WOOD_DARK)[tone], second=(P.WOOD_DARK, P.WOOD, "#35231a")[tone], wood=True, mottle=0.12, bump=0.5, worn=0.4)


def iron():
    return painted("vale-iron", "#5b5560", second="#77645a", rough=0.5, metal=0.5, worn=0.3)


def rope():
    return painted("vale-rope", "#c9a871", second="#8f7048", grain=40, worn=0.1)


def dark():
    return painted("vale-dark", "#1f1518", mottle=0.05, worn=0)


def amber_glass():
    return painted("vale-amber", P.AMBER, second="#ff8f1f", rough=0.18, glow=0.28, mottle=0.2, worn=0.55)


def cloth(colour):
    return painted("vale-cloth" + colour, colour, mottle=0.08, grain=50, bump=0.15, worn=0.12, vary=0.02)


# ---- the wild ones
def pine(seed):
    return nature.pine(seed, (P.PINE, P.PINE_DEEP, P.PINE_LIT), P.BARK, tip=P.PINE_TIP)


def bush(seed):
    return nature.bush(seed, ("#6f9a3e", "#5a8437", "#87ad48"))


def rock(seed):
    return nature.stone("rock", seed, grey(), 0.46, 0.34)


def scree(seed):
    return nature.scree(seed, grey())


def flowers(seed):
    return nature.flowers(seed, ("#f29bb0", "#fff3e2", "#ffd65b", "#c9a4e8"))


def boulder(seed):
    """Terradon asleep: one great mossy stone, smaller ones against it."""
    s = Shape("boulder", 4).use(painted("vale-boulder", "#aca294", second="#8f8679", moss="#7f9348", mottle=0.22, grain=9, bump=0.8, worn=0.2, vary=0))
    s.ball((0, 0, 0.34), 1, (0.94, 0.66, 0.70), 5, 0.20)
    s.ball((0.62, -0.28, 0.14), 1, (0.36, 0.30, 0.30), 4, 0.26)
    s.ball((-0.74, -0.30, 0.08), 1, (0.22, 0.20, 0.18), 4, 0.3)
    # the old cracks across its face
    s.use(painted("vale-crack", "#5f574e", worn=0, mottle=0.1))
    return s.mesh()


def ambers(s, at=(0, 0, 0), size=1.0, count=7):
    """A cluster of amber growing out of a knuckle of rock."""
    s.use(amber_glass())
    for i in range(count):
        u = i / max(1, count - 1) * 2 - 1
        lean = u * 0.62 + s.rnd.uniform(-0.08, 0.08)
        h = (0.40 - 0.20 * abs(u)) * size * s.rnd.uniform(0.85, 1.1)
        s.crystal((at[0] + u * 0.11 * size, at[1] + s.rnd.uniform(-0.05, 0.05) * size, at[2] - 0.02), 0.050 * size * s.rnd.uniform(0.8, 1.15), h, (s.rnd.uniform(-0.15, 0.2), lean, s.rnd.random()))


def amber(seed):
    s = Shape("amber", seed)
    s.use(red_rock())
    for x in (-0.09, 0.07):
        s.ball((x, 0.02, 0.01), 0.10, (1.2, 0.9, 0.55), 2, 0.4)
    ambers(s)
    return s.mesh()


# ---- the road's furniture
def signpost(seed):
    """Two blank boards that point both ways along the road."""
    s = Shape("signpost", seed)
    s.use(wood()).tube([(0, 0, -0.1), (0.012, 0, 0.7), (0, 0, 1.36)], [0.052, 0.045, 0.040], 9)
    s.use(wood(2)).lathe([(0.052, 1.35), (0.030, 1.41), (0.004, 1.44)], 9)
    for z, way, tilt in ((1.13, 1, 0.05), (0.84, -1, -0.04)):
        x0, x1, h = -0.12 * way, 0.46 * way, 0.105
        edge = [(x0, z - h), (x1, z - h + tilt * 0.3), (x1 + 0.13 * way, z + tilt), (x1, z + h + tilt), (x0, z + h)]
        s.use(wood(1)).slab(edge if way > 0 else edge[::-1], -0.105, -0.055)
        s.use(iron())
        for q in (-0.05, 0.05):
            s.ball((0, -0.11, z + q), 0.014, n=1)
    s.use(grey())
    for i in range(8):
        a = i * TAU / 8 + s.rnd.uniform(-0.2, 0.2)
        s.ball((0.15 * math.cos(a) * 1.3, 0.12 * math.sin(a), 0.02), s.rnd.uniform(0.045, 0.075), (1.25, 1, 0.75), 2, 0.35)
    return s.mesh()


def fence(seed):
    s = Shape("fence", seed)
    xs = (-0.48, -0.16, 0.17, 0.48)
    for x in xs:
        lean = s.rnd.uniform(-0.02, 0.02)
        h = s.rnd.uniform(0.33, 0.38)
        s.use(wood()).tube([(x, 0, -0.08), (x + lean, 0, h)], [0.036, 0.030], 8)
        s.use(wood(1)).lathe([(0.030, 0), (0.004, 0.045)], 8, (x + lean, 0, h))
    for z in (0.13, 0.25):
        s.use(wood(1)).tube([(-0.55, -0.035, z + 0.01), (-0.16, -0.038, z - 0.006), (0.17, -0.032, z + 0.008), (0.55, -0.036, z - 0.004)], [0.017, 0.021, 0.019, 0.015], 7)
        s.use(rope())
        for x in xs:
            s.tube([(x + 0.036 * math.cos(a), -0.022 + 0.040 * math.sin(a), z) for a in [k * TAU / 8 for k in range(9)]], 0.0075, 5)
    return s.mesh()


# ---- the mine
def rails(s, x0, x1, y, gauge=0.15):
    """A bit of track: two rails on sleepers bedded in grit."""
    n = max(2, round((x1 - x0) / 0.13))
    s.use(wood(2))
    for i in range(n + 1):
        s.box((x0 + (x1 - x0) * i / n, y, 0.008), (0.055, gauge * 2.4, 0.03), 0.008, (0, 0, s.rnd.uniform(-0.05, 0.05)))
    s.use(iron())
    for sg in (-1, 1):
        s.box(((x0 + x1) / 2, y + sg * gauge * 0.8, 0.036), (x1 - x0 + 0.06, 0.022, 0.03), 0.005)


def cart(seed):
    """The mine's cart, full of amber, on the end of its track."""
    s = Shape("cart", seed)
    rails(s, -0.52, 0.52, 0)
    base, lip = (0.235, 0.15), (0.32, 0.205)
    z0, z1 = 0.135, 0.40
    for part, (a, b) in enumerate((((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1)))):
        for k in range(3):  # its planks, three to a side
            u0, u1 = k / 3 + 0.012, (k + 1) / 3 - 0.012
            r = lambda u, c: tuple((base[i] + (lip[i] - base[i]) * u) * c[i] for i in (0, 1)) + (z0 + (z1 - z0) * u,)
            inner = lambda p: (p[0] * 0.90, p[1] * 0.86, p[2])
            q = [r(u0, a), r(u0, b), r(u1, b), r(u1, a)]
            w = [inner(p) for p in q]
            s.use(wood(k % 2)).add(q + w, [(0, 1, 2, 3), (7, 6, 5, 4), (3, 2, 6, 7), (1, 0, 4, 5), (0, 3, 7, 4), (2, 1, 5, 6)])
    s.use(iron())
    for z, g in ((z0 + 0.02, 0.10), (z1, 1.02)):  # bands round foot and lip
        u = (z - z0) / (z1 - z0)
        c = [(base[i] + (lip[i] - base[i]) * u) * 1.02 for i in (0, 1)]
        s.tube([(-c[0], -c[1], z), (c[0], -c[1], z), (c[0], c[1], z), (-c[0], c[1], z), (-c[0], -c[1], z)], 0.013, 6)
    for x in (-0.235, 0.235):
        s.tube([(x, -0.156, z0), (x * 1.33, -0.215, z1)], 0.012, 6)
    s.use(wood(2)).box((0, 0, 0.12), (0.44, 0.24, 0.05))
    s.use(dark()).box((0, 0, 0.30), (0.50, 0.30, 0.05))
    for x in (-0.15, 0.15):
        for y in (-0.165, 0.165):
            s.use(iron()).move((x, y, 0.105), (math.pi / 2, 0, 0)).lathe([(0.018, -0.03), (0.075, -0.022), (0.075, 0.022), (0.018, 0.03)], 18)
            s.move((x, y - 0.035, 0.105), (math.pi / 2, 0, 0)).lathe([(0.024, -0.02), (0.024, 0.02)], 10)
            s.move()
    for x, y, q in ((-0.14, 0.0, 0.72), (0.02, 0.05, 0.95), (0.15, -0.02, 0.74), (-0.03, -0.08, 0.6)):
        ambers(s, (x, y, 0.33), q, 5)
    return s.mesh()


def tunnel(seed):
    """The mine's mouth: a hood of red rock over a timbered way in."""
    s = Shape("tunnel", seed)
    s.use(red_rock())
    for x, y, z, a, b, c in ((-0.62, 0.42, 0.25, 0.42, 0.55, 0.62), (0.62, 0.42, 0.22, 0.42, 0.55, 0.60), (0, 0.55, 0.80, 0.68, 0.60, 0.46),
                             (-0.34, 0.48, 0.80, 0.42, 0.5, 0.42), (0.40, 0.52, 0.74, 0.42, 0.5, 0.42), (-0.86, 0.10, 0.04, 0.20, 0.24, 0.26), (0.88, 0.14, 0.04, 0.17, 0.22, 0.22)):
        s.ball((x, y, z), 1, (a, b, c), 4, 0.30)
    s.use(dark()).box((0, 0.42, 0.34), (0.66, 0.60, 0.72))
    s.use(wood())
    for sg in (-1, 1):  # posts, a lintel and its two braces
        s.box((sg * 0.35, 0.02, 0.33), (0.10, 0.11, 0.76), 0.016, (0, sg * 0.05, 0))
        s.box((sg * 0.25, -0.005, 0.60), (0.055, 0.07, 0.24), 0.01, (0, sg * -0.75, 0))
    s.use(wood(1)).box((0, 0.0, 0.735), (0.98, 0.14, 0.125), 0.02, (0, 0.015, 0))
    s.use(wood(2))
    for i in range(3):  # the timbers further in
        s.box((0, 0.13 + i * 0.01, 0.64 - i * 0.03), (0.58, 0.02, 0.04))
    s.use(iron())
    for x in (-0.35, 0.35):
        s.ball((x, -0.075, 0.735), 0.02, n=1)
    s.move(turn=(0, 0, math.pi / 2))
    rails(s, -0.34, 0.12, 0, 0.13)
    s.move()
    ambers(s, (-0.63, -0.10, 0.02), 0.85, 6)
    ambers(s, (0.62, -0.08, 0.02), 0.7, 5)
    ambers(s, (0.44, 0.10, 1.06), 0.6, 5)
    return s.mesh()


# ---- the Old Columns
def shaft(s, z0, z1, r0, r1, n=14, broken=False):
    """A fluted shaft in drums; a broken one ends in a torn edge."""
    K, drums = n * 4, max(2, round((z1 - z0) / 0.36))
    for d in range(drums):
        a, b = z0 + (z1 - z0) * d / drums, z0 + (z1 - z0) * (d + 1) / drums
        dx, dy = s.rnd.uniform(-0.007, 0.007), s.rnd.uniform(-0.005, 0.005)
        last = broken and d == drums - 1
        rows = []
        for u in (0, 0.03, 0.5, 0.97, 1):
            z = a + (b - a) * u
            r = (r0 + (r1 - r0) * (z - z0) / (z1 - z0)) * (0.955 if u in (0, 1) and not last else 1)
            row = []
            for i in range(K):
                t = i * TAU / K
                k = r * (1 - 0.075 * abs(math.sin(t * n / 2)) ** 0.6)
                torn = (0.10 * math.sin(t * 2 + 1) + 0.07 * math.sin(t * 5) + 0.06 * math.sin(t * 9 + 2) - 0.08) * u ** 2 if last else 0
                row.append((dx + k * math.cos(t), dy + k * math.sin(t), z + torn))
            rows.append(row + row[:1])
        s.use(stone(d)).sheet(rows, smooth=False)
        if last:
            top = rows[-1][:-1]
            s.add(top + [(dx + 0.02, dy, b - 0.14)], [(i, (i + 1) % K, K) for i in range(K)])
    return s


def pillar(s, tall, r=0.205, broken=False):
    s.use(stone(1)).box((0, 0, 0.045), (0.58, 0.58, 0.13), 0.02)
    s.use(stone()).lathe([(0.265, 0.11), (0.285, 0.14), (0.265, 0.175), (0.225, 0.185), (0.235, 0.21), (0.21, 0.235)], 32)
    shaft(s, 0.23, tall - (0 if broken else 0.24), r, r * 0.86, broken=broken)
    if not broken:
        t = tall - 0.24
        s.use(stone()).lathe([(r * 0.86, t - 0.01), (r * 0.97, t + 0.02), (r * 0.88, t + 0.05), (r * 1.18, t + 0.12)], 32)
        s.use(stone(1)).box((0, 0, t + 0.17), (0.58, 0.58, 0.10), 0.02)
        s.use(stone()).box((0.01, 0, t + 0.235), (0.52, 0.52, 0.04), 0.014)


def ivy(s, points):
    """Leaves climbing the shade side of a stone."""
    s.use(painted("vale-ivy", "#6f8f45", second="#4f7436", worn=0, mottle=0.25))
    for x, y, z in points:
        for _ in range(5):
            s.ball((x + s.rnd.gauss(0, 0.03), y - 0.01, z + s.rnd.gauss(0, 0.045)), s.rnd.uniform(0.018, 0.032), (1, 0.4, 1), 1)


def column(seed):
    s = Shape("column", seed)
    pillar(s, 2.44)
    ivy(s, [(-0.10 + 0.05 * math.sin(i * 1.3), -0.195, 0.22 + i * 0.09) for i in range(9)])
    return s.mesh()


def broken_column(seed):
    s = Shape("brokenColumn", seed)
    pillar(s, 1.60, broken=True)
    ivy(s, [(0.09 + 0.05 * math.sin(i * 1.7), -0.195, 0.2 + i * 0.08) for i in range(6)])
    s.use(stone()).ball((0.33, -0.18, 0.03), 0.085, (1.3, 1, 0.8), 2, 0.5)
    s.ball((-0.32, -0.12, 0.02), 0.055, (1.3, 1, 0.8), 2, 0.5)
    return s.mesh()


def drum(seed):
    """A fallen drum of a column, half sunk in the grass."""
    s = Shape("drum", seed)
    s.move((0, 0, 0.13), (0, math.pi / 2, 0.24))
    shaft(s, -0.27, 0.27, 0.165, 0.160)
    for z, r in ((0.27, 0.153), (-0.27, 0.158)):
        s.use(stone(1)).lathe([(r, z), (r * 0.5, z * 1.012), (0.01, z * 1.012)] if z > 0 else [(0.01, z * 1.012), (r * 0.5, z * 1.012), (r, z)], 24)
    s.move()
    return s.mesh()


# ---- the Gladiators' Camp
def tent(seed):
    """A striped tent: cloth that sags between its poles, a scalloped edge,
    its door tied back, ropes pegged out round it."""
    colour = (P.GOLD_CLOTH, P.RED_CLOTH)[seed % 2]
    s = Shape("tent", seed)
    n, K, J = 12, 72, 14
    R, H = 0.56, 1.10
    door = math.radians(270)

    def skin(t, u):
        """The cloth at angle t, u of the way from its hem to the ring."""
        sag = 1 - 0.10 * math.sin(math.pi * u) - 0.045 * abs(math.sin(t * n / 2)) * math.sin(math.pi * min(1, u * 1.1 + 0.1))
        r = (R * (1 - u) + 0.045 * u) * sag
        return (r * math.cos(t), r * math.sin(t) * 0.92, 0.02 + (H - 0.02) * u ** 0.94)

    for i in range(K):
        t0, t1 = i * TAU / K, (i + 1) * TAU / K
        away = abs((t0 + t1) / 2 - door)
        s.use(cloth(colour if int((i / K * n + 0.5)) % 2 else P.CREAM))
        rows = []
        for j in range(J + 1):
            u = j / J
            if away < 0.34 * (1 - u / 0.62) and u < 0.62:
                continue
            rows.append([skin(t0, u), skin(t1, u)])
        s.sheet(rows)
        # the scallops of its valance
        a, b = skin(t0, 0.30), skin(t1, 0.30)
    s.use(dark()).lathe([(R * 0.80, 0.0), (0.30, 0.5), (0.05, 0.92)], 20)
    s.use(cloth(P.CREAM))
    for sg in (-1, 1):  # the door's two flaps, tied back
        t = door + sg * 0.36
        a, b, c = skin(t, 0.0), skin(t, 0.30), skin(door + sg * 0.04, 0.60)
        o = (a[0] + sg * 0.10, a[1] - 0.10, 0.02)
        m = (b[0] + sg * 0.055, b[1] - 0.075, b[2] - 0.02)
        s.sheet([[a, o], [b, m], [c, (c[0] + sg * 0.004, c[1] - 0.012, c[2])]])
        s.sheet([[o, a], [m, b], [(c[0] + sg * 0.004, c[1] - 0.012, c[2]), c]])
    s.use(cloth(colour)).lathe([(0.075, H - 0.035), (0.062, H + 0.015), (0.03, H + 0.03)], 16)
    s.use(wood(2)).tube([(0, 0, H - 0.05), (0, 0, H + 0.24)], 0.013, 7)
    s.use(painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).ball((0, 0, H + 0.25), 0.022, n=2)
    flag = [[(0.012 + 0.17 * u, 0.018 * math.sin(u * 5), H + 0.215 - 0.02 * u - (1 - u) * 0.10 * v - u * 0.05) for u in (0, 0.25, 0.5, 0.75, 1)] for v in (1, 0)]
    s.use(cloth(colour)).sheet(flag)
    for i in range(8):  # ropes and pegs
        t = (i + 0.5) * TAU / 8
        if abs(t - door) < 0.5:
            continue
        a = skin(t, 0.34)
        b = (0.74 * math.cos(t), 0.70 * math.sin(t), 0.01)
        s.use(rope()).tube([a, b], 0.006, 5)
        s.use(wood(2)).tube([(b[0] - 0.012, b[1], 0.055), (b[0] + 0.012, b[1], -0.03)], 0.012, 6)
    return s.mesh()


def dummy(seed):
    """A straw man to practice on: a sack head, a stuffed body, a target."""
    s = Shape("dummy", seed)
    straw = painted("vale-straw", "#e3c368", second="#b98f3c", wood=True, mottle=0.18, bump=0.8, worn=0.1)
    sack = painted("vale-sack", "#d8bd8a", second="#b8986a", grain=60, bump=0.4, worn=0.15)
    s.use(wood()).tube([(0, 0, -0.08), (0.01, 0, 0.9)], [0.042, 0.034], 8)
    s.use(wood(2))
    for t in (0.6, 2.6, 4.7):
        s.tube([(0.0, 0, 0.16), (0.17 * math.cos(t), 0.15 * math.sin(t), -0.02)], 0.020, 6)
    s.use(sack).lathe([(0.05, 0.34), (0.135, 0.40), (0.185, 0.52), (0.180, 0.64), (0.125, 0.75), (0.055, 0.80)], 22, (0, 0, 0), True, 0.03)
    s.use(straw)
    for z, r in ((0.35, 0.05), (0.80, 0.045)):
        for i in range(12):
            t = i * TAU / 12
            s.tube([(r * math.cos(t), r * math.sin(t), z), (r * 1.9 * math.cos(t), r * 1.9 * math.sin(t), z + (0.05 if z > 0.5 else -0.07))], [0.012, 0.004], 5)
    s.use(rope())
    for z, r in ((0.47, 0.172), (0.70, 0.158)):
        s.tube([(r * math.cos(k * TAU / 24), r * math.sin(k * TAU / 24), z) for k in range(25)], 0.011, 6)
    s.use(wood(1)).tube([(-0.33, -0.02, 0.665), (0.33, -0.02, 0.685)], [0.026, 0.024], 8)
    s.use(straw)
    for sg in (-1, 1):
        for i in range(9):
            t = i * TAU / 9
            s.tube([(sg * 0.31, -0.02 + 0.018 * math.cos(t), 0.675 + 0.018 * math.sin(t)), (sg * 0.40, -0.02 + 0.05 * math.cos(t), 0.675 + 0.05 * math.sin(t))], [0.010, 0.004], 5)
    s.use(sack).ball((0, 0, 0.935), 0.118, (1, 0.95, 1.05), 3, 0.05)
    s.use(rope()).tube([(0.062 * math.cos(k * TAU / 16), 0.062 * math.sin(k * TAU / 16), 0.825) for k in range(17)], 0.012, 6)
    s.use(cloth(P.RED_CLOTH))  # a band round its brow
    s.lathe([(0.117, 0.955), (0.121, 0.975), (0.112, 1.0)], 24, close=False)
    for i, (r, c) in enumerate(((0.105, P.CREAM), (0.072, P.RED_CLOTH), (0.036, P.CREAM))):  # the target on its chest
        s.use(cloth(c)).move((0, -0.180 - i * 0.006, 0.575), (math.pi / 2, 0, 0)).lathe([(r, 0.0), (r, 0.012), (0.002, 0.014)], 24)
    s.move()
    return s.mesh()


# ---- the canyon and the Coliseum's gate
def cliff(seed):
    """A butte of red rock: a sheer head on a skirt of fallen stone."""
    from mathutils import Vector, noise
    s = Shape("cliff", seed)
    s.use(red_rock())
    K, off = 84, s.rnd.uniform(-40, 40)
    steps = ((0, 1.0), (0.10, 0.93), (0.22, 0.83), (0.36, 0.76), (0.40, 0.71), (0.62, 0.68), (0.80, 0.665), (0.84, 0.62), (0.86, 0.565), (1.06, 0.55), (1.30, 0.535), (1.42, 0.52), (1.46, 0.47), (1.70, 0.44), (1.84, 0.425), (1.89, 0.38))
    rows = []
    for z, r in steps:
        row = []
        for i in range(K):
            t = i * TAU / K
            rib = noise.fractal(Vector((math.cos(t) * 2.3 + off, math.sin(t) * 2.3, z * 0.28)), 1.0, 2.0, 4)
            gully = abs(math.sin(t * 5 + off + z * 0.5)) ** 0.5
            k = r * 0.90 * (1 + 0.24 * rib - 0.09 * (1 - gully) * min(1, z * 3))
            row.append((k * math.cos(t) * 1.0, k * math.sin(t) * 0.74, z * (1 + 0.05 * rib) - 0.05))
        rows.append(row + row[:1])
    s.sheet(rows, smooth=False)
    top = rows[-1][:-1]
    s.use(painted("vale-top", "#d9bd62", second="#a99a3f", mottle=0.2, worn=0))
    s.add(top + [(0, 0, 1.92)], [(i, (i + 1) % K, K) for i in range(K)], True)
    s.use(red_rock())
    for _ in range(12):
        t, q = s.rnd.uniform(math.pi, TAU), s.rnd.uniform(0.04, 0.12)
        s.ball((0.96 * math.cos(t), 0.66 * math.sin(t), q * 0.4), q, (1.2, 1, 0.85), 2, 0.5)
    ambers(s, (0.16, -0.10, 1.84), 0.55, 5)
    return s.mesh()


def hanging(s, colour, x, y, top, wide, drop):
    """A long banner hung from its bar, its foot cut in a swallow's tail."""
    rows, C = [], 8
    for j in range(9):
        v = j / 8
        row = []
        for i in range(C + 1):
            u = i / C * 2 - 1
            tail = drop * v - (0.11 * (1 - abs(u)) if j == 8 else 0)
            fold = 0.016 * math.sin(u * 7 + v * 2.5) * (0.4 + v)
            row.append((x + u * wide / 2 * (1 - 0.03 * v), y + fold, top - tail))
        rows.append(row)
    s.use(cloth(colour)).sheet(rows)
    s.sheet([r[::-1] for r in rows])
    return s


def banner_post(seed):
    colour, trim = ((P.GOLD_CLOTH, "#fff0c4"), (P.BLUE_CLOTH, P.GOLD_CLOTH))[seed % 2]
    s = Shape("bannerPost", seed)
    s.use(stone(1)).box((0, 0, 0.09), (0.42, 0.42, 0.26), 0.025)
    s.use(stone()).box((0, 0, 0.27), (0.32, 0.32, 0.15), 0.022)
    s.use(wood()).tube([(0, 0, 0.3), (0, 0, 1.98)], [0.038, 0.030], 10)
    s.use(wood(2)).tube([(-0.25, -0.05, 1.86), (0.25, -0.05, 1.86)], 0.022, 8)
    gold = painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)
    s.use(gold).ball((0, 0, 2.03), 0.052, n=3)
    s.lathe([(0.04, 1.96), (0.048, 1.985), (0.03, 2.0)], 14)
    for sg in (-1, 1):
        s.ball((sg * 0.26, -0.05, 1.86), 0.030, n=2)
    hanging(s, colour, 0, -0.075, 1.85, 0.38, 1.02)
    s.use(cloth(trim))
    s.sheet([[(-0.19, -0.088, 1.80), (0.19, -0.088, 1.80)], [(-0.19, -0.090, 1.84), (0.19, -0.090, 1.84)]])
    return s.mesh()


KINDS = {
    "pine": pine, "bush": bush, "rock": rock, "scree": scree, "flowers": flowers, "signpost": signpost,
    "boulder": boulder, "tunnel": tunnel, "cart": cart, "amber": amber, "column": column,
    "brokenColumn": broken_column, "drum": drum, "tent": tent, "dummy": dummy, "fence": fence,
    "cliff": cliff, "bannerPost": banner_post,
}
