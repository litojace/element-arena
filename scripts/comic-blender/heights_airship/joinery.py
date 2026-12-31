"""The airship's planked deck and the turned rail that follows its side."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from floating_stones.timber import BOARDS
from heights.props import wood
from kinds import PAVING, THING
from kit import Shape, hue
from things import gold

UP = 0.68  # the rail's top over the deck


def planks(outline, y0, y1, wide, long, seed):
    """Boards along x from y0 to y1, cut to the deck's side: `outline(y)` gives
    where it begins and ends there. Butted ends lie apart from row to row."""
    s = Shape("deck-planks", seed)
    r = np.random.default_rng(seed)
    seam = hue("#4a3142", worn=0, vary=0)
    n = round((y1 - y0) / wide)
    w = (y1 - y0) / n
    for i in range(n):
        near, far = y0 + w * i, y0 + w * (i + 1)
        (a0, b0), (a1, b1) = outline(near), outline(far)
        left, right = min(a0, a1), max(b0, b1)
        cuts = np.arange(left - r.uniform(0, long), right + long, long)
        for c0, c1 in zip(cuts, cuts[1:]):
            clip = lambda x, a, b: min(max(x, a), b)
            q, e = 0.018 * w, 0.005
            ring = [(clip(c0 + e, a0, b0), near + q), (clip(c1 - e, a0, b0), near + q), (clip(c1 - e, a1, b1), far - q), (clip(c0 + e, a1, b1), far - q)]
            if max(p[0] for p in ring) - min(p[0] for p in ring) < 0.02:
                continue
            s.use(BOARDS[int(r.integers(4))]).add([(x, y, 0.0) for x, y in ring], [(0, 1, 2, 3)])
            for x in (c0 + 0.09, c1 - 0.09):
                for y in (near + 0.25 * w, far - 0.25 * w):
                    if max(a0, a1) + 0.05 < x < min(b0, b1) - 0.05:
                        s.use(hue("#5a3f4c", worn=0, vary=0)).ball((x, y, 0), 0.018, (1, 1.6, 0.35), 1)
        s.use(seam).add([(a0, near, -0.012), (b0, near, -0.012), (b1, far, -0.012), (a1, far, -0.012)], [(0, 1, 2, 3)])
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def rail(at, ends, balusters, posts):
    """Along `at(s)` -> (x, y), s from ends[0] to ends[1]: a sill, turned
    balusters, posts under gold balls, a flat cap with a gold line."""
    s = Shape("deck-rail", 5)
    line = [at(t) for t in np.linspace(*ends, 140)]
    out = []
    for i, (x, y) in enumerate(line):
        (ax, ay), (bx, by) = line[max(i - 1, 0)], line[min(i + 1, len(line) - 1)]
        far = math.hypot(bx - ax, by - ay)
        out.append(((by - ay) / far, (ax - bx) / far))

    def bar(half, z0, z1):
        ring = lambda side, z: [(x + nx * half * side, y + ny * half * side, z) for (x, y), (nx, ny) in zip(line, out)]
        s.sheet([ring(-1, z0), ring(1, z0), ring(1, z1), ring(-1, z1), ring(-1, z0)], smooth=False)

    s.use(wood(0))
    bar(0.075, 0.0, 0.09)
    s.use(wood(1))
    bar(0.095, UP - 0.085, UP)
    s.use(gold())
    bar(0.080, UP - 0.125, UP - 0.088)
    s.use(wood(1))
    for t in balusters:
        x, y = at(t)
        s.lathe([(0.030, 0.09), (0.034, 0.13), (0.056, 0.26), (0.050, 0.34), (0.026, 0.46), (0.036, 0.54), (0.030, UP - 0.12)], 16, (x, y, 0))
    for t in posts:
        x, y = at(t)
        s.use(wood(0)).lathe([(0.115, -0.02), (0.115, UP + 0.02), (0.100, UP + 0.045)], 28, (x, y, 0))
        s.use(gold()).lathe([(0.07, UP + 0.03), (0.105, UP + 0.055), (0.06, UP + 0.085)], 24, (x, y, 0), close=False)
        s.ball((x, y, UP + 0.165), 0.105, n=4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
