"""Stone underfoot: a landing of flags before a landmark, and cobbles along
the road."""
import numpy as np
from scipy.spatial import Voronoi

import kit
from kinds import PAVING, THING

F = np.float32


def landing(terrain, x, back, wide, stone, steps=4):
    """A paved landing round x, from a landmark's foot (`back`) to the road's
    near edge, and the steps down from it. `stone(n)` gives its materials."""
    front = float(terrain.road_y(x)) - float(terrain.road_half(x)) - 0.12
    s = kit.Shape("landing")
    rows = max(3, round((back + 0.4 - front) / 0.42))
    deep = (back + 0.4 - front) / rows
    for j in range(rows):
        cols = round(wide / 0.52)
        for i in range(cols + j % 2):
            u0, u1 = max(0, i - 0.5 * (j % 2)) / cols, min(cols, i + 1 - 0.5 * (j % 2)) / cols
            s.use(stone(s.rnd.randrange(2)))
            s.box((x - wide / 2 + wide * (u0 + u1) / 2, front + deep * (j + 0.5), 0.012 + s.rnd.uniform(-0.008, 0.006)), (wide * (u1 - u0) - 0.02, deep - 0.02, 0.10), 0.016, (s.rnd.uniform(-0.006, 0.006), s.rnd.uniform(-0.006, 0.006), 0))
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    f = kit.Shape("landing-steps")
    for k in range(steps):
        n = round((wide + k * 0.3) / 0.6)
        for i in range(n):
            f.use(stone(i + k))
            f.box((x + ((i + 0.5) / n - 0.5) * (wide + 0.05 + k * 0.30), (front + back) / 2 - 0.05 - k * 0.11, -0.085 - k * 0.115), ((wide + 0.05 + k * 0.30) / n - 0.012, back - front + k * 0.22, 0.112), 0.014)
    kit.stand(f.mesh(), (0, 0, 0), index=THING)


def cobbles(terrain, x0, x1, stones, seed=41, size=0.215, gap=0.016, up=0.035):
    """Rounded stones fitted together from edge to edge of the road, between
    x0 and x1. `stones` are the materials they are cut from."""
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
        if np.any(np.abs(ring - (x, y)) > size * 3) or y < lo.min() - 0.05 or y > hi.max() + 0.05:
            continue
        ring[:, 1] = np.clip(ring[:, 1], lo + r.uniform(-0.05, 0.03), hi + r.uniform(-0.03, 0.05))
        ring[:, 0] = np.clip(ring[:, 0], x0, x1)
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
