"""What grows by the water in any land: reeds, lily pads, palms."""
import math

from kit import TAU, Shape, hue


def blade(s, x, y, h, a, lean, wide):
    """One long leaf, bending over at its tip."""
    ca, sa = math.cos(a), math.sin(a)
    rows = []
    for i in range(6):
        u = i / 5
        out, k = lean * h * u ** 2, wide * (1 - u ** 1.6) + 0.001
        rows.append([(x + ca * out - 0.8 * k, y + sa * out, h * u * (1 - 0.22 * lean * u)), (x + ca * out, y + sa * out - 0.35 * k, h * u * (1 - 0.22 * lean * u)), (x + ca * out + 0.8 * k, y + sa * out, h * u * (1 - 0.22 * lean * u))])
    s.sheet(rows)


def reeds(name, wide, tall, many, seed):
    s = Shape(name, seed)
    r = s.rnd
    greens = [hue(c, worn=0, mottle=0.14, vary=0.05) for c in ("#5f8a43", "#7ba04c", "#4b7440", "#96ad58")]
    for _ in range(many * 5):
        s.use(greens[r.randrange(4)])
        blade(s, r.gauss(0, wide * 0.20), r.gauss(0, wide * 0.10), tall * r.uniform(0.5, 0.95), r.uniform(0, TAU), r.uniform(0.15, 0.6), 0.013)
    for _ in range(many):
        x, y, h = r.gauss(0, wide * 0.20), r.gauss(0, wide * 0.09), tall * r.uniform(0.80, 1.06)
        dx = r.uniform(-0.04, 0.04)
        s.use(greens[1]).tube([(x, y, 0), (x + dx * 0.4, y, h * 0.6), (x + dx, y, h)], 0.006, 5)
        s.use(hue("#7d4f30", second="#5e3a25", grain=60, worn=0)).tube([(x + dx * 0.86, y, h * 0.80), (x + dx * 0.90, y, h * 0.83), (x + dx * 0.97, y, h * 0.94), (x + dx, y, h * 0.96)], [0.008, 0.020, 0.020, 0.006], 8)
    return s.mesh()


def lily_pan(seed):
    s = Shape("lilyPan", seed)
    r = s.rnd
    for i, (x, y, q) in enumerate(((-0.30, 0.55, 0.21), (0.14, 0.72, 0.17), (0.02, 0.28, 0.24), (0.42, 0.42, 0.18), (-0.44, 0.92, 0.12), (0.38, 0.92, 0.11))):
        notch = r.uniform(0, TAU)
        s.use(hue(("#6fae5a", "#86bd62", "#5c9d57")[i % 3], second="#a9cf74", mottle=0.12, worn=0, tips=("#c4d97f", q * 0.8, q)))
        spokes = [notch + 0.18 + k * (TAU - 0.36) / 26 for k in range(27)]
        rows = [[(x + q * u * math.cos(a), y + q * u * 1.55 * math.sin(a), 0.010 + 0.022 * u ** 6 + 0.004 * math.cos(a * 9)) for a in spokes] for u in (0.02, 0.5, 0.88, 1.0)]
        s.sheet([w[::-1] for w in rows])
        if i in (0, 3):
            for ring, (count, long, up) in enumerate(((9, 0.085, 0.5), (7, 0.065, 1.1))):
                s.use(hue(("#f6a8bd", "#ffd9e2")[ring], worn=0, mottle=0.05))
                for k in range(count):
                    a = (k + ring * 0.5) * TAU / count
                    s.ball((x + 0.04 * math.cos(a), y + 0.04 * math.sin(a), 0.045 + ring * 0.018), long / 2, (0.55 + 0.45 * abs(math.cos(a)), 0.55 + 0.45 * abs(math.sin(a)), 0.45 + 0.4 * up), 2)
            s.use(hue("#ffcf4a", worn=0)).ball((x, y, 0.075), 0.026, n=2)
    return s.mesh()


def palm(seed, lean=(0.12, 0.38), tall=(1.0, 1.3), pot=None):
    """A leaning palm, its fronds feathered. `pot(s)` builds what it is
    planted in, if anything, and returns how high its earth is."""
    s = Shape("palm", seed)
    r = s.rnd
    s.move((0, 0, pot(s) if pot else 0))
    lean, tall = r.uniform(*lean), r.uniform(*tall)
    s.use(hue("#b08a5e", second="#8a6843", strata=("#7c5c3b", 26), grain=30, bump=0.6, worn=0.2))
    top = (lean, 0, tall)
    s.tube([(lean * u ** 1.8, 0, tall * u - 0.06) for u in [i / 8 for i in range(9)]] + [top], [0.075 - 0.030 * i / 9 for i in range(10)], 10)
    greens = [hue(c, worn=0, mottle=0.12, vary=0.06) for c in ("#5fa350", "#7fb85a", "#478a4c")]
    for i in range(11):
        a = i * TAU / 11 + r.uniform(-0.15, 0.15)
        ca, sa, long, up = math.cos(a), math.sin(a), r.uniform(0.52, 0.66), r.uniform(0.35, 0.75)
        rib = [(top[0] + ca * long * u, top[1] + sa * long * u, top[2] + long * (up * u - 1.05 * u * u)) for u in [k / 12 for k in range(13)]]
        s.use(greens[i % 3]).tube(rib, [0.014 - 0.001 * k for k in range(13)], 5)
        for k in range(1, 13):
            x, y, z = rib[k]
            wide = 0.19 * math.sin(math.pi * min(1, 0.18 + k / 13 * 0.85))
            for side in (-1, 1):
                ox, oy = -sa * side, ca * side
                tip = (x + ox * wide + ca * 0.09, y + oy * wide + sa * 0.09, z - wide * 0.55)
                s.add([(x - ca * 0.020, y - sa * 0.020, z), (x + ca * 0.026, y + sa * 0.026, z), tip], [(0, 1, 2) if side > 0 else (1, 0, 2)])
    for i in range(4):
        a = i * TAU / 4
        s.use(hue("#7a5434", worn=0.2)).ball((top[0] + 0.055 * math.cos(a), 0.055 * math.sin(a), top[2] - 0.055), 0.042, n=2)
    return s.mesh()
