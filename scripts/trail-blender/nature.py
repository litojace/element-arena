"""Trees, bushes, stones and flowers any land may grow, in its own colours.
Sizes are the layout's: a pine stands 2.1 units tall, a bush half a unit wide.
"""
import math

from kit import TAU, Shape, painted


def bough(s, at, turn, long, wide, droop):
    """One heavy bough of needles: a leaf-shaped cushion that leaves the
    trunk, sags and lifts its tip."""
    N, K = 13, 6
    ca, sa = math.cos(turn), math.sin(turn)
    rows = []
    for i in range(N):
        u = i / (N - 1)
        # needles stand out along its edge
        half = (1.10 if i % 2 else 0.74) * wide * (math.sin(math.pi * min(1, 0.16 + u * 0.80)) ** 0.8) * (1 - 0.25 * u) if i < N - 1 else 0.004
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


def pine(seed, colours, bark, tip, tiers=10):
    """A pine with weight: tier on tier of drooping boughs round a trunk."""
    s = Shape("pine", seed)
    r, tall = s.rnd, 2.2
    green = [painted(f"needles{i}{colours[i]}", c, second=colours[(i + 1) % len(colours)], rough=0.95, mottle=0.24, grain=26, bump=0.5, worn=0.0, vary=0.16, tips=(tip, 0.16, 0.44)) for i, c in enumerate(colours)]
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
    """A round bush: leaves all over a few soft humps."""
    s = Shape("bush", seed)
    r = s.rnd
    leaf = leaves(colours)
    humps = []
    for _ in range(9):
        a, d = r.uniform(0, TAU), r.uniform(0.0, 0.17)
        humps.append(((d * math.cos(a) * 1.15, d * math.sin(a), 0.07 + (0.2 - d) * 0.75), r.uniform(0.075, 0.115)))
    for at, size in humps:
        leafy(s, at, size, leaf, (1, 1, 0.85), 75)
    return s.mesh()


def leaves(colours):
    """A plant's three greens: its shade, its body and its light."""
    return [painted("leaves" + c, c, rough=0.95, mottle=0.22, grain=30, bump=0.3, worn=0.0, vary=0.14) for c in colours]


def leafy(s, at, size, leaf, squash=(1, 1, 0.85), many=75, long=(0.030, 0.048), low=-0.35):
    """A soft hump covered in leaves, darker underneath; `low` is how far
    down its sides they grow."""
    r = s.rnd
    s.use(leaf[1]).ball(at, size, squash, 2, 0.3)
    for _ in range(many):
        a, up = r.uniform(0, TAU), r.uniform(low, 1)
        flat = math.sqrt(1 - up * up)
        out = (flat * math.cos(a), flat * math.sin(a), up)
        s.use(leaf[0 if up < 0.45 else 2] if r.random() < 0.75 else leaf[1])
        leaflet(s, [at[i] + out[i] * size * squash[i] * 0.98 for i in range(3)], out, r.uniform(*long))


def cloud_tree(name, seed, colours, bark, tall=1.12, wide=1.0, pads=9):
    """A garden tree: a bent trunk, its boughs each holding a flat cushion of
    leaves."""
    s = Shape(name, seed)
    r, leaf = s.rnd, leaves(colours)
    wood = painted("bark" + bark, bark, second="#2f2030", wood=True, worn=0.15)
    lean = r.uniform(-0.09, 0.09)
    spine = [(0, 0, -0.08), (lean * 0.8, 0.01, tall * 0.22), (-lean * 0.5, 0.02, tall * 0.42), (lean * 0.4, 0, tall * 0.62)]
    s.use(wood).tube(spine, [0.075, 0.055, 0.045, 0.030], 9)
    for i in range(4):
        a = i * TAU / 4 + r.random()
        s.tube([(0.02 * math.cos(a), 0.02 * math.sin(a), 0.07), (0.10 * math.cos(a), 0.10 * math.sin(a), 0.01), (0.16 * math.cos(a), 0.16 * math.sin(a), -0.05)], [0.036, 0.026, 0.010], 6)
    places = [(lean * 0.4, 0.0, tall * 0.88, 0.25)]
    for i in range(pads - 1):
        a, u = i * 2.4 + r.uniform(-0.3, 0.3), (i % 4) / 3
        reach = wide * (0.40 - 0.13 * u) * r.uniform(0.85, 1.1)
        places.append((reach * math.cos(a), reach * math.sin(a) * 0.8, tall * (0.50 + 0.30 * u) + r.uniform(-0.03, 0.03), (0.215 - 0.03 * u) * r.uniform(0.9, 1.15)))
    for x, y, z, q in places:
        start = spine[2] if z < tall * 0.62 else spine[3]
        s.use(wood).tube([start, ((start[0] + x) / 2, (start[1] + y) / 2, (start[2] + z) / 2 - 0.035), (x, y, z - q * 0.12)], [0.030, 0.021, 0.012], 6)
        leafy(s, (x, y, z), q, leaf, (1.12, 1.0, 0.46), int(2600 * q * q), (0.028, 0.046), -0.15)
    return s.mesh()


def leaflet(s, at, out, long):
    """One leaf that grows outward and lies back a little."""
    from mathutils import Vector
    way = (Vector(out) + Vector([s.rnd.uniform(-0.8, 0.8) for _ in range(3)])).normalized()
    side = way.cross(Vector((0.3, -1, 0.2))).normalized() * long * 0.36
    p = Vector(at)
    s.add([p, p + way * long * 0.5 + side, p + way * long, p + way * long * 0.5 - side], [(0, 1, 2, 3)])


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


def flowers(seed, petals, stem="#6f8f45", bloom=1.0, many=7, wide=1.0, cheer=0.0):
    """A handful of small flowers on their stems, leaves at the foot: how
    `many`, how `wide` they stand and how big they `bloom`; `cheer`: how
    much of a petal's color shows in the shade too."""
    s = Shape("flowers", seed)
    r, green = s.rnd, painted("stem" + stem, stem, worn=0, vary=0.1)
    for i in range(many):
        x, y, h = r.gauss(0, 0.085 * wide), r.gauss(0, 0.06 * wide), r.uniform(0.07, 0.15)
        c = petals[r.randrange(len(petals))]
        s.use(green).tube([(x, y, -0.02), (x + 0.008, y, h)], 0.006, 5)
        s.use(painted(f"petal{c}{cheer or ''}", c, rough=0.7, mottle=0.06, worn=0, vary=0.04, glow=cheer))
        for p in range(5):
            a = p * TAU / 5
            s.ball((x + 0.008 + 0.020 * bloom * math.cos(a), y - 0.008 + 0.012 * bloom * math.sin(a), h + 0.016 * bloom * math.sin(a)), 0.0165 * bloom, (1, 0.6, 1), 1)
        s.use(painted("flower-heart", "#ffcf4a", worn=0)).ball((x + 0.008, y - 0.022 * bloom, h), 0.0115 * bloom, (1, 1, 1), 1)
    return s.mesh()


def hedge(s, tones, x0, x1, y0, y1, h):
    """A clipped hedge: leaves all over a block with soft edges."""
    leaf = leaves(tones)
    s.use(leaf[1]).box(((x0 + x1) / 2, (y0 + y1) / 2, h / 2 - 0.02), (x1 - x0, y1 - y0, h), 0.05)
    r = s.rnd
    faces = (((x1 - x0) * h, lambda: ((r.uniform(x0, x1), y0, r.uniform(0, h)), (0, -1, 0.2))),
             ((x1 - x0) * (y1 - y0) * 0.7, lambda: ((r.uniform(x0, x1), r.uniform(y0, y1), h - 0.02), (0, 0, 1))),
             ((y1 - y0) * h * 0.6, lambda: ((x0, r.uniform(y0, y1), r.uniform(0, h)), (-1, 0, 0.2))),
             ((y1 - y0) * h * 0.6, lambda: ((x1, r.uniform(y0, y1), r.uniform(0, h)), (1, 0, 0.2))))
    for i, (area, spot) in enumerate(faces):
        for _ in range(int(area * 1500)):
            at, out = spot()
            s.use(leaf[2] if i == 1 and r.random() < 0.7 else leaf[r.randrange(2)])
            leaflet(s, at, out, r.uniform(0.030, 0.050))
