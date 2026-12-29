"""Trees, bushes, stones and flowers any land may grow, in its own colours.
Sizes are the layout's: a pine stands 2.1 units tall, a bush half a unit wide.
"""
import math

from kit import TAU, Shape, painted


def bough(s, at, turn, long, wide, droop):
    """One heavy bough of needles: a leaf-shaped cushion that leaves the
    trunk, sags and lifts its tip."""
    N, K = 7, 8
    ca, sa = math.cos(turn), math.sin(turn)
    rows = []
    for i in range(N):
        u = i / (N - 1)
        half = wide * (math.sin(math.pi * min(1, 0.16 + u * 0.80)) ** 0.8) * (1 - 0.25 * u) if i < N - 1 else 0.004
        d, z = long * u, -droop * (u ** 1.3) + 0.35 * droop * max(0, u - 0.72)
        ring = []
        for k in range(K):
            t = k * TAU / K
            side, up = half * math.cos(t), half * 0.52 * math.sin(t)
            if math.sin(t) < 0:
                up *= 0.7
            ring.append((at[0] + ca * d - sa * side, at[1] + sa * d + ca * side, at[2] + z + up))
        rows.append(ring + ring[:1])
    s.sheet(rows)


def pine(seed, colours, bark, tiers=9):
    """A pine with weight: tier on tier of drooping boughs round a trunk."""
    s = Shape("pine", seed)
    r, tall = s.rnd, 2.2
    green = [painted(f"needles{i}{colours[i]}", c, second=colours[(i + 1) % len(colours)], rough=0.95, mottle=0.24, grain=26, bump=0.5, worn=0.0, vary=0.16) for i, c in enumerate(colours)]
    s.use(painted("bark" + bark, bark, second="#4a3022", wood=True, worn=0.15))
    s.tube([(0, 0, -0.1), (0.01, 0, 0.35), (0, 0, tall * 0.9)], [0.085, 0.062, 0.012], 9)
    for i in range(5):  # roots that hold it
        a = i * TAU / 5 + r.random()
        s.tube([(0.03 * math.cos(a), 0.03 * math.sin(a), 0.10), (0.10 * math.cos(a), 0.10 * math.sin(a), 0.02), (0.17 * math.cos(a), 0.17 * math.sin(a), -0.05)], [0.045, 0.032, 0.012], 6)
    for t in range(tiers):
        u = t / (tiers - 1)
        z = 0.34 + (tall - 0.52) * u ** 0.93
        reach = 0.46 * (1 - u) ** 0.82 + 0.07
        n = round(11 - 5 * u)
        for i in range(n):
            a = (i + 0.5 * (t % 2)) * TAU / n + r.uniform(-0.14, 0.14)
            k = reach * r.uniform(0.86, 1.10)
            s.use(green[(t + i + r.randrange(2)) % 2] if u < 0.75 else green[-1])
            bough(s, (0, 0, z + r.uniform(-0.03, 0.03)), a, k, 0.50 * k * math.sin(math.pi / n) * 2 + 0.015, 0.34 * k + 0.02)
        s.use(green[0]).lathe([(reach * 0.55, z - 0.10), (0.02, z + 0.17)], 10, smooth=True, close=False)
    s.use(green[-1]).lathe([(0.055, tall - 0.20), (0.035, tall - 0.08), (0.004, tall + 0.05)], 8)
    return s.mesh()


def bush(seed, colours):
    s = Shape("bush", seed)
    r = s.rnd
    leaf = [painted("leaves" + c, c, rough=0.95, mottle=0.28, grain=30, bump=0.7, worn=0.0, vary=0.14) for c in colours]
    for i in range(11):
        a, d = r.uniform(0, TAU), r.uniform(0.02, 0.17)
        s.use(leaf[i % len(leaf)])
        s.ball((d * math.cos(a) * 1.15, d * math.sin(a), 0.09 + (0.2 - d) * 0.75), r.uniform(0.085, 0.13), (1, 1, 0.85), 3, 0.42)
    return s.mesh()


def stone(name, seed, material, wide, tall, n=3, rough=0.42):
    """One weathered stone, its foot in the ground."""
    s = Shape(name, seed).use(material)
    s.ball((0, 0, tall * 0.30), 1, (wide / 2, wide * 0.36, tall * 0.72), n, rough)
    return s.mesh()


def scree(seed, material):
    s = Shape("scree", seed).use(material)
    for _ in range(9):
        q = s.rnd.uniform(0.02, 0.055)
        s.ball((s.rnd.gauss(0, 0.10), s.rnd.gauss(0, 0.07), q * 0.4), q, (1.2, 1, 0.75), 2, 0.5)
    return s.mesh()


def flowers(seed, petals, stem="#6f8f45"):
    """A handful of small flowers on their stems, leaves at the foot."""
    s = Shape("flowers", seed)
    r, green = s.rnd, painted("stem" + stem, stem, worn=0, vary=0.1)
    for i in range(7):
        x, y, h = r.gauss(0, 0.085), r.gauss(0, 0.06), r.uniform(0.07, 0.15)
        c = petals[r.randrange(len(petals))]
        s.use(green).tube([(x, y, -0.02), (x + 0.008, y, h)], 0.006, 5)
        s.use(painted("petal" + c, c, rough=0.7, mottle=0.06, worn=0, vary=0.04))
        for p in range(5):
            a = p * TAU / 5
            s.ball((x + 0.008 + 0.020 * math.cos(a), y - 0.008 + 0.012 * math.sin(a), h + 0.016 * math.sin(a)), 0.0165, (1, 0.6, 1), 1)
        s.use(painted("flower-heart", "#ffcf4a", worn=0)).ball((x + 0.008, y - 0.022, h), 0.0115, (1, 1, 1), 1)
    return s.mesh()
