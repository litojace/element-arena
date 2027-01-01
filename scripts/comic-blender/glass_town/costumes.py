"""Trinket's costumes: a rail of them under a shelf of hats, in a room lit by a
string of little bulbs. Sizes are the comic's picture units, `k` Blender's."""
import math

import trailkit  # noqa: F401
from kit import hue
from promenade.props import gilt

# cloth, trim, what is on it, half its hem, how long, its sleeves
COSTUMES = (("#4a68b8", "#f2c75c", "stars", 58, 214, "long"), ("#dc5a70", "#fff8ee", "stripes", 50, 168, "long"),
            ("#f0ae3c", "#b84a6c", "diamonds", 56, 206, "puffed"), ("#4fae86", "#f7e3a4", "plain", 62, 236, "none"),
            ("#f08fb0", "#fff8ee", "dots", 62, 182, "puffed"), ("#e2a84a", "#8f6cc0", "stripes", 54, 214, "none"),
            ("#fbf4e6", "#4a7fc0", "dots", 54, 170, "long"), ("#d8584a", "#f7d070", "stars", 62, 232, "none"))


def cloth(col):
    return hue(col, second=col, mottle=0.08, grain=30, bump=0.12, worn=0, vary=0)


def half(t, hem):
    """Half a dress's width down it: shoulders, waist, a full skirt."""
    if t < 0.36:
        return 33 - 9 * math.sin(math.pi / 2 * t / 0.36)
    return 24 + (hem - 24) * ((t - 0.36) / 0.64) ** 0.72


def dress(s, x, y, z, k, spec):
    """Hung by its shoulders at (x, z)."""
    col, trim, motif, hem, long, sleeves = spec
    rows, cols = 30, 24
    main, other = cloth(col), cloth(trim)
    grid = []
    for j in range(rows + 1):
        t = j / rows
        w, line = half(t, hem), []
        for i in range(cols + 1):
            a = math.pi * i / cols
            fold = 1 + 0.05 * max(0, t - 0.36) * math.sin(a * 13)
            line.append((x - k * w * fold * math.cos(a), y - k * (13 + 9 * t) * math.sin(a) * fold, z - k * long * t))
        grid.append(line)
    for j in range(rows):
        for i in range(cols):
            t = j / rows
            on = {"stripes": (j // 3) % 2, "diamonds": (i // 4 + j // 4) % 2}.get(motif, 0) or t > 0.955 or 0.335 < t < 0.40
            s.use(other if on else main).add([grid[j][i], grid[j + 1][i], grid[j + 1][i + 1], grid[j][i + 1]], [(0, 1, 2, 3)], True)
    if motif in ("dots", "stars"):
        s.use(other)
        for j in range(3, rows - 2, 4):
            for i in range(3 + (j // 4) % 2 * 2, cols - 2, 5):
                px, py, pz = grid[j][i]
                if motif == "dots":
                    s.ball((px, py - 0.4 * k, pz), 4.6 * k, (1, 0.3, 1), 2)
                else:
                    s.slab([(px + r * k * math.sin(b), pz + r * k * math.cos(b)) for r, b in [((6.4, 2.6)[n % 2], n * math.pi / 5) for n in range(10)]], py - 1.6 * k, py)
    for side in (-1, 1):
        if sleeves == "long":
            s.use(main).tube([(x + side * k * 28, y, z - 4 * k), (x + side * k * 40, y - 5 * k, z - 48 * k), (x + side * k * 41, y - 6 * k, z - 92 * k)], [11 * k, 9 * k, 8 * k], 12)
            s.use(other).tube([(x + side * k * 41, y - 6 * k, z - 90 * k), (x + side * k * 41, y - 6 * k, z - 99 * k)], 9.4 * k, 12)
        elif sleeves == "puffed":
            s.use(main).ball((x + side * k * 34, y - 3 * k, z - 15 * k), 16 * k, (1, 0.8, 1), 3)
            s.use(other).tube([(x + side * k * 37, y - 3 * k, z - 27 * k), (x + side * k * 38, y - 3 * k, z - 32 * k)], 11 * k, 12)
    s.use(other)
    for side in (-1, 1):  # its collar
        s.slab([(x + side * k * a, z - k * b) for a, b in ((1, 2), (20, -5), (24, 8), (12, 17))][::side], y - 17 * k, y - 10 * k)
    s.use(gilt()).tube([(x - 30 * k, y + 2 * k, z - 3 * k), (x, y + 2 * k, z + 9 * k), (x + 30 * k, y + 2 * k, z - 3 * k)], 1.8 * k, 6)
    s.tube([(x, y + 2 * k, z + 8 * k), (x, y + 2 * k, z + 17 * k), (x + 5 * k, y + 2 * k, z + 25 * k), (x, y + 2 * k, z + 30 * k), (x - 5 * k, y + 2 * k, z + 25 * k)], 1.6 * k, 6)


def hats(s, xs, y, z, k):
    """A top hat, a straw one, a crown, a wizard's, a red one, on their shelf."""
    p = lambda profile: [(r * k, h * k) for r, h in profile]
    top_hat = lambda x, col, band: (s.use(cloth(col)).lathe(p([(34, 0), (35, 3), (20, 5), (19, 24), (22, 44), (1, 45)]), 32, (x, y, z)), s.use(cloth(band)).lathe(p([(20.6, 6), (20.4, 14)]), 32, (x, y, z), close=False))
    top_hat(xs[0] + 14 * k, "#3a2f55", "#d8566a")
    s.use(hue("#efd9a0", second="#dcbf7c", grain=30, bump=0.4, worn=0, vary=0)).lathe(p([(40, 0), (40, 3), (21, 6), (20, 24), (15, 29), (1, 30)]), 32, (xs[1], y, z))
    s.use(cloth("#d8566a")).lathe(p([(21.8, 6), (21.2, 13)]), 32, (xs[1], y, z), close=False)
    s.use(gilt())
    n, r = 5, 26
    s.lathe(p([(r, 0), (r + 1.5, 2), (r + 1.5, 10), (r, 12)]), 40, (xs[2], y, z), close=False)
    for i in range(10):
        a = math.tau * (i + 0.5) / 10
        c, q = math.cos(a), math.sin(a)
        up = 34 if i % 2 else 26
        s.add([(xs[2] + k * (r * math.cos(a + b)), y + k * (r * math.sin(a + b)), z + 9 * k) for b in (-0.30, 0.30)] + [(xs[2] + k * r * 1.08 * c, y + k * r * 1.08 * q, z + up * k)], [(0, 1, 2), (0, 2, 1)])
        s.ball((xs[2] + k * r * 1.08 * c, y + k * r * 1.08 * q, z + (up + 2) * k), 3.2 * k, n=2)
    s.use(cloth("#7f6ad0")).lathe(p([(36, 0), (36, 3), (20, 6), (9, 38), (1, 62)]), 32, (xs[3], y, z))
    s.use(gilt()).lathe(p([(20.8, 5), (19.6, 11)]), 32, (xs[3], y, z), close=False)
    top_hat(xs[4] - 14 * k, "#d8584a", "#fff4e4")


def rack(s, xs, y, top, floor, k):
    """The whole show behind its panes (their middles `xs`), from the window's
    head down to its sill."""
    x0, x1 = xs[0] - 120 * k, xs[-1] + 120 * k
    s.use(hue("#7c5078", second="#8d5f86", mottle=0.12, glow=0.10, worn=0, vary=0)).sheet([[(x, y + 90 * k, z) for x in (x0 - 0.6, x1 + 0.6)] for z in (floor - 0.2, top + 0.2)], smooth=False)
    shelf, rail = top - 104 * k, top - 130 * k
    s.use(gilt()).box(((x0 + x1) / 2, y + 40 * k, shelf - 4 * k), (x1 - x0, 80 * k, 8 * k), 0.004)
    s.tube([(x0, y, rail), (x1, y, rail)], 4 * k, 12)
    hats(s, xs, y + 20 * k, shelf, k)
    at = [xs[0]] + [x + d * k for x in xs[1:4] for d in (-46, 46)] + [xs[4]]
    for i, x in enumerate(at):
        dress(s, x, y - 2 * k + (i % 2) * 4 * k, rail - 25 * k, k, COSTUMES[i % len(COSTUMES)])
    s.use(hue("#5a3a50", worn=0, vary=0)).tube([(x0 + (x1 - x0) * i / 60, y - 30 * k, top - (12 + 9 * abs(math.sin(i * math.pi / 10))) * k) for i in range(61)], 1.0 * k, 5)
    s.use(hue("#ffe6a8", second="#fff6d8", glow=1.3, worn=0, vary=0))
    for i in range(20):
        u = (i + 0.5) / 20
        s.ball((x0 + (x1 - x0) * u, y - 30 * k, top - (18 + 9 * abs(math.sin(u * 60 * math.pi / 10))) * k), 5.5 * k, (1, 1, 1.25), 2)


def aside(s, x, y, top, floor, k, side, col):
    """A curtain tied back at a window's side: wide at the top, nipped, loose."""
    tie, long = 0.62, top - floor
    drape = hue(col, second=col, mottle=0.06, glow=0.05, worn=0, vary=0)
    grid = []
    for j in range(33):
        t = j / 32
        wide = (120 - 94 * math.sin(math.pi / 2 * t / tie) ** 1.6) if t < tie else 26 + 32 * ((t - tie) / (1 - tie)) ** 0.7
        grid.append([(x + side * k * wide * i / 48, y - k * (8 * math.sin(i / 48 * math.tau * 5) + 6 * math.sin(math.pi * t / tie)), top - long * t) for i in range(49)])
    s.use(drape).sheet(grid)
    s.use(gilt()).box((x + side * 15 * k, y - 8 * k, top - long * tie), (36 * k, 34 * k, 11 * k), 0.004)
