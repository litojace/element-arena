"""What the window looks out on: a hillside rising from under the sill, with an
old round tree, a fence, a path up to the farm, and hills behind it. We look
up at all of it: the eye line runs under the sill."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from houses import Make, Size, chimney, door, house, window
from kinds import GROUND, THING
from kit import Shape, hue, timber
from nature import bush, leafy, leaves
from noise import wave
from room import EYE, FOCAL, HORIZON, MIDDLE

GREENS = ("#5f9a4c", "#79b25a", "#a5cf74")


def hill(name, near, far, colour, second, seed, rough=1.0):
    """Land that rises from row `near[1]` at distance near[0] to its ridge at
    far. Returns how high it lies at a place."""
    (d0, r0), (d1, r1) = near, far
    high = lambda d, row: EYE + (HORIZON - row) * d / FOCAL
    z0, z1 = high(d0, r0), high(d1, r1)
    us, vs = np.linspace(-0.55, 0.05, 90), np.linspace(0, 1.25, 40)

    def z(x, y):
        v = (y - d0) / (d1 - d0)
        rise = z0 + (z1 - z0) * v if v <= 1 else z1 - (v - 1) * (z1 - z0) * 1.6
        return rise + float(wave(np.array([x / d1 * 60 + v * 3]), seed, 24)[0]) * 0.028 * d1 * rough * min(1, max(0, v) * 1.6)

    s = Shape(name, seed).use(hue(colour, second=second, mottle=0.12, grain=8, bump=0.3, worn=0, vary=0, rough=1))
    s.sheet([[(u * (d0 + (d1 - d0) * v), d0 + (d1 - d0) * v, z(u * (d0 + (d1 - d0) * v), d0 + (d1 - d0) * v)) for u in us] for v in vs])
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    return z


def at(z, u, away):
    """A place on a hill, `u` across the drawing."""
    x = (u - MIDDLE) / FOCAL * away
    return x, away, z(x, away)


def tree(z):
    s = Shape("round-tree", 7)
    leaf = leaves(GREENS)
    s.use(timber("#8a6244", "#5a3d2a")).tube([(0, 0, -0.1), (0.02, 0, 0.45), (-0.02, 0, 0.95)], [0.15, 0.10, 0.07], 10)
    s.tube([(0, 0, 0.55), (0.18, 0, 0.85), (0.34, 0, 1.05)], [0.055, 0.045, 0.03], 8)
    s.tube([(0, 0, 0.60), (-0.16, 0, 0.88), (-0.30, 0, 1.08)], [0.055, 0.045, 0.03], 8)
    for x, y, h, r in ((0, 0, 1.55, 0.40), (0.36, 0, 1.25, 0.34), (-0.36, 0, 1.28, 0.33), (0.02, -0.18, 1.18, 0.34), (0.22, 0.02, 1.62, 0.28), (-0.22, 0, 1.64, 0.27)):
        leafy(s, (x, y, h), r, leaf, (1, 1, 0.9), 520, (0.05, 0.085), -0.6)
    kit.stand(s.mesh(), at(z, 296, 21), 1.0, index=THING)


def fence(z):
    s = Shape("fence", 3)
    posts = [at(z, u, 25 + 0.012 * (u - 330)) for u in range(336, 560, 21)]
    wood = timber("#d9b98a", "#a98455")
    for x, y, h in posts:
        s.use(wood).box((x, y, h + 0.17), (0.055, 0.05, 0.46), 0.008)
    for (x0, y0, h0), (x1, y1, h1) in zip(posts, posts[1:]):
        for up in (0.15, 0.30):
            s.tube([(x0, y0 - 0.03, h0 + up), (x1, y1 - 0.03, h1 + up)], 0.022, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def path(z):
    """Bare earth winding up to the farm's door, laid just over the grass."""
    s = Shape("path", 2).use(hue("#b8905f", second="#a27c4f", mottle=0.1, bump=0.2, worn=0, vary=0, rough=1))
    line = [(372, 14.5), (392, 17), (404, 20), (398, 24), (412, 28), (440, 32.5), (452, 35.5)]
    rows = []
    for t in np.linspace(0, len(line) - 1, 60):
        i = min(int(t), len(line) - 2)
        k = t - i
        k = k * k * (3 - 2 * k)
        u, d = (line[i][a] * (1 - k) + line[i + 1][a] * k for a in (0, 1))
        half = 0.24
        rows.append([(x, y, h + 0.012) for x, y, h in [at(z, u + side * half / d * FOCAL, d) for side in (-1, -0.5, 0, 0.5, 1)]])
    s.sheet(rows)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).visible_shadow = False  # it lies on the grass


def farm(z):
    make = Make(wall=hue("#fbf1dc", mottle=0.06, worn=0.1, vary=0), trim=timber("#a9764b"), roof=hue("#d5674a", second="#bd5238", mottle=0.12, worn=0.2),
                ridge=hue("#b84f38", worn=0.2), door=timber("#8a5a3a"), glass=hue("#6f9fc0", rough=0.3, worn=0, vary=0), boards=0.0)
    size = Size(wide=1.05, deep=0.75, wall=0.52, roof=0.42)
    s = house(Shape("farm", 5), size, make)
    door(s, size, make, 0.0)
    for u in (-0.32, 0.32):
        window(s, size, make, u, 0.28)
    chimney(s, 0.30, 0.06, 0.62, 0.42, hue("#d9a184", worn=0.2, vary=0), hue("#8d5a48", worn=0, vary=0))
    x, y, h = at(z, 452, 36.5)
    kit.stand(s.mesh(), (x, y, h - 0.05), 1.75, 0.22, index=THING)
    barn = Make(wall=hue("#c9553f", second="#b4462f", mottle=0.1, worn=0.2, vary=0), trim=hue("#f6ead4", worn=0, vary=0), roof=hue("#8d6f63", second="#7a5d52", worn=0.2),
                ridge=hue("#7a5d52", worn=0.2), door=hue("#f0e0c4", worn=0.1, vary=0), glass=hue("#6f9fc0", worn=0, vary=0), boards=0.08)
    size = Size(wide=0.8, deep=0.9, wall=0.50, roof=0.42, gable=True)
    b = house(Shape("barn", 6), size, barn)
    door(b, size, barn, 0.0, wide=0.26, tall=0.34)
    x, y, h = at(z, 497, 37)
    kit.stand(b.mesh(), (x, y, h - 0.05), 1.55, -0.12, index=THING)


def growing(z):
    shapes = [bush(i, GREENS) for i in (1, 2)]
    for i, (u, away, big) in enumerate(((352, 24, 1.5), (520, 24, 2.2), (425, 36.8, 2.0), (478, 37.2, 1.8), (250, 26, 2.4), (268, 32, 2.6), (388, 38.5, 2.6), (366, 39, 2.2))):
        kit.stand(shapes[i % 2], at(z, u, away), big, i * 1.3, index=THING)


def build():
    meadow = hill("meadow", (12, 336), (40, 252), "#8cc063", "#a6d079", 11, 0.10)
    hill("far-hills", (60, 262), (105, 232), "#86bb8c", "#97c79a", 23)
    hill("farthest-hills", (130, 250), (190, 219), "#8fb9b4", "#9bc4c0", 37)
    tree(meadow)
    fence(meadow)
    path(meadow)
    farm(meadow)
    growing(meadow)
