"""Stone underfoot: a landing of flags before a landmark, and cobbles along
the road, slabs in courses, bonded edges, round floors."""
import numpy as np
from scipy.spatial import Voronoi

import kit
from kinds import LITTLE, PAVING, THING

F = np.float32


def landing(terrain, x, back, wide, stone, steps=0, up=0.045):
    """A paved landing round x, from a landmark's foot (`back`) to the road's
    far edge: the road itself runs on before it, so nobody takes it for a
    wall across the way. `stone(n)` gives its materials; `steps` more lie
    under it where it stands in water."""
    far = lambda u: float(terrain.road_y(u)) + float(terrain.road_half(u))
    half, back = lambda u: float(terrain.road_half(u)), back + 0.4
    x0, x1 = x - wide / 2, x + wide / 2
    flags(terrain, x0, x1, lambda u: half(u) + 0.02, lambda u: back - float(terrain.road_y(u)), max(2, round((back - far(x)) / 0.42)), 0.85, [stone(n) for n in range(3)], 47, 0.014, up, 0.12)
    f = kit.Shape("landing-steps")
    for k in range(steps):
        w, d = wide + 0.05 + k * 0.30, back - far(x) + k * 0.11
        n = round(w / 0.6)
        for i in range(n):
            f.use(stone(i + k)).box((x + ((i + 0.5) / n - 0.5) * w, back - d / 2, -0.085 - k * 0.115), (w / n - 0.012, d, 0.112), 0.014)
    if steps:
        kit.stand(f.mesh(), (0, 0, 0), index=THING)


def cobbles(terrain, x0, x1, stones, seed=41, size=0.215, gap=0.016, up=0.035, keep=None):
    """Rounded stones fitted together from edge to edge of the road, between
    x0 and x1. `stones` are the materials they are cut from; `keep(x, y)` may
    leave some out."""
    r = np.random.default_rng(seed)
    points, wide = [], size * 1.35  # seen squashed, so laid longer away from us
    for i, x in enumerate(np.arange(x0 - size, x1 + size, size)):
        y, half = float(terrain.road_y(x)), float(terrain.road_half(x))
        n = max(2, round(2 * half / wide))
        for j in range(-1, n + 1):
            points.append((x + r.uniform(-0.3, 0.3) * size, y - half + (j + 0.5 + 0.5 * (i % 2) - 0.25) * 2 * half / n + r.uniform(-0.26, 0.26) * wide))
    cells = Voronoi(np.array(points))
    s = kit.Shape("cobbles", seed)
    for k, region in enumerate(cells.point_region):
        corners = cells.regions[region]
        if -1 in corners or len(corners) < 3:
            continue
        x, y = points[k]
        ring = cells.vertices[corners]
        lo, hi = terrain.road_y(ring[:, 0]) - terrain.road_half(ring[:, 0]), terrain.road_y(ring[:, 0]) + terrain.road_half(ring[:, 0])
        if np.any(np.abs(ring - (x, y)) > size * 3) or y < lo.min() - 0.05 or y > hi.max() + 0.05 or (keep and not keep(x, y)):
            continue
        ring[:, 1] = np.clip(ring[:, 1], lo + r.uniform(-0.05, 0.03), hi + r.uniform(-0.03, 0.05))
        ring[:, 0] = np.clip(ring[:, 0], x0 - r.uniform(0, 0.14), x1 + r.uniform(0, 0.14))
        mid = ring.mean(0)
        reach = np.hypot(*(ring - mid).T).mean()
        if reach < 0.03:
            continue
        # each corner cut off, so no stone ends in a point
        round_ = np.concatenate([[p * 0.76 + q * 0.24, p * 0.24 + q * 0.76] for p, q in zip(ring, np.roll(ring, -1, 0))])
        ground = float(terrain.ground(mid[0], mid[1]))
        top = ground + up + r.uniform(-0.010, 0.008)
        lay = lambda shrink, z: [(*(mid + (p - mid) * shrink), z) for p in round_]
        k0 = 1 - gap / reach
        rows = [lay(k0, ground - 0.03), lay(k0, top - 0.018), lay(k0 * 0.90, top - 0.003), lay(k0 * 0.5, top + 0.004), lay(0.02, top + 0.005)]
        s.use(stones[int(r.integers(len(stones)))]).sheet([row + row[:1] for row in rows])
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def flags(terrain, x0, x1, low, high, courses, long, stones, seed=43, gap=0.010, up=0.0, deep=0.05, keep=None):
    """Cut slabs in courses that follow the road, from `low` to `high` across
    it: each `f(x)`, measured from the road's middle. Every course breaks its
    joints over the one before. `keep(x, y)` may
    leave some out. No pen on them: their joints are colour."""
    r = np.random.default_rng(seed)
    s = kit.Shape("flags", seed)
    across = lambda x, v: float(terrain.road_y(x)) + low(x) + (high(x) - low(x)) * v
    for j in range(courses):
        a = x0 - long * float(r.uniform(0, 0.9))
        while a < x1:
            b = a + long * float(r.uniform(0.75, 1.3))
            u0, u1 = max(a, x0) + gap / 2, min(b, x1) - gap / 2
            a = b
            if u1 - u0 < 0.05:
                continue
            v0, v1 = j / courses, (j + 1) / courses
            if keep and not keep((u0 + u1) / 2, across((u0 + u1) / 2, (v0 + v1) / 2)):
                continue
            top = up + float(r.uniform(-0.005, 0.005))
            edge = 0.010
            ring = lambda k, z: [(u, y, z) for u, y in ((u0 + k, across(u0, v0) + gap / 2 + k), (u1 - k, across(u1, v0) + gap / 2 + k), (u1 - k, across(u1, v1) - gap / 2 - k), (u0 + k, across(u0, v1) - gap / 2 - k))]
            low_, mid, high_ = ring(0, top - deep), ring(0, top - edge), ring(edge, top)
            s.use(stones[int(r.integers(len(stones)))])
            faces = [(8, 9, 10, 11)] + [(k + i, k + (i + 1) % 4, k + 4 + (i + 1) % 4, k + 4 + i) for k in (0, 4) for i in range(4)]
            s.add(low_ + mid + high_, faces)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def quoins(terrain, x, side, low, high, courses, stones, reach=(0.14, 0.44), seed=49, gap=0.012, up=0.045):
    """The edge of a floor at `x`, toward the west (-1) or the east (1): a
    long stone and a short one by turns, bonded into the paving on both sides.
    `low` and `high` are how far off it runs."""
    r = np.random.default_rng(seed)
    s, deep = kit.Shape("quoins", seed), (high - low) / courses
    for j in range(courses):
        out, back = reach[j % 2] + float(r.uniform(-0.03, 0.03)), reach[(j + 1) % 2]
        s.use(stones[int(r.integers(len(stones)))])
        s.box((x + side * (out - back) / 2, low + (j + 0.5) * deep, up - 0.04), (out + back, deep - gap, 0.08), 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def round_floor(cx, cy, rings, stone, gap=0.014, up=0.012):
    """A round floor: `rings` are (outer radius, how many stones), from the
    middle out."""
    s, r0 = kit.Shape("round-floor"), 0.0
    for j, (r1, n) in enumerate(rings):
        for i in range(n):
            a0, a1 = (i + 0.5 * (j % 2)) * np.pi * 2 / n, (i + 1 + 0.5 * (j % 2)) * np.pi * 2 / n
            m = max(2, round(36 / n))
            arc = lambda r, back: [(cx + r * np.cos(a), cy + r * np.sin(a), up) for a in np.linspace(a0 + gap / 2 / r, a1 - gap / 2 / r, m + 1)][::back]
            s.use(stone(s.rnd.randrange(3)))
            v = arc(r1 - gap / 2, 1) + (arc(r0 + gap / 2, -1) if j else [(cx, cy, up)])
            s.add(v, [tuple(range(len(v)))])
        r0 = r1
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
