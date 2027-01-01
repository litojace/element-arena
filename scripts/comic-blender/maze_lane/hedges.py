"""The lane's hedges: two that lean in overhead and one across its far end,
all leaves, and the eyes that look out of them."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING
from kit import Shape, hue

from .views import AHEAD, PANEL, UNIT

HALF, LEAN, TALL = 600 * UNIT, 380 * UNIT, 1240 * UNIT
NEAR, TURN = 0.17 * AHEAD, 4.6 * AHEAD
LEAVES = ("#4f8a64", "#6aa678", "#93c98c")  # the maze's green, near a lamp
# Side, how far up, how deep, how big, how tilted (EYES there): clear of
# Shadopus and what it says, on the right.
EYES = ((-1, 0.42, 1.05, 24, 0.1), (-1, 0.6, 1.7, 18, -0.12), (-1, 0.28, 2.5, 12, 0.0),
        (1, 0.45, 0.64, 17, -0.08), (1, 0.36, 0.94, 14, 0.12), (1, 0.52, 2.7, 11, 0.05))


def on(side, v, y):
    """A hedge's face, `v` from its foot to its top."""
    return side * (HALF - (HALF - LEAN) * v * v), y, v * TALL


def out(side, v):
    """Which way it faces there."""
    slope = 2 * (HALF - LEAN) * v / TALL
    k = math.hypot(1, slope)
    return np.array((-side / k, -0.25, -slope / k))


def eye_spots():
    """Each pair's middle, how big it is and how it tilts."""
    for side, v, deep, size, tilt in EYES:
        x, y, z = on(side, v, deep * AHEAD)
        k = size * deep * UNIT * 1.05
        yield x - side * (1.9 * k + 0.08), y - 0.05, z, k, tilt


def clear_of_eyes(places):
    """Which leaves do not hang between us and a pair."""
    unit, row, away = PANEL.seen(*places.T)
    keep = np.ones(len(places), bool)
    for x, y, z, k, _ in eye_spots():
        u, r, _ = PANEL.seen(x, y, z)
        big = (k + 0.012) * PANEL.focal / y  # and a leaf beside them does not reach over
        keep &= ~((np.hypot((unit - u) / 4.2, (row - r) / 3.0) < big) & (away < y + 0.1))
    return keep


def leaves(name, places, facings, sizes, seed, *, loose=(-0.02, 0.05), stray=0.62, tones=LEAVES):
    """One leaf at each place, a little folded, lying near the hedge's face:
    `loose` is how far in or out of it, `stray` how much its way wanders."""
    r = np.random.default_rng(seed)
    n = len(places)
    way = facings * 0.75 + r.normal(0, stray, (n, 3)) + np.array((0, 0, -0.25))
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.cross(way, facings + r.normal(0, 0.3, (n, 3)))
    side /= np.linalg.norm(side, axis=1)[:, None]
    up = np.cross(side, way)
    q = (sizes * r.uniform(0.75, 1.3, n))[:, None]
    base = places + facings * r.uniform(*loose, n)[:, None]
    tip, mid = base + way * q, base + way * q * 0.45 - up * q * 0.06
    fore = base + way * q * 0.78
    rim = [base] + [p + s * side * q * w + up * q * 0.07 for p, s, w in ((mid - way * q * 0.22, 1, 0.24), (mid, 1, 0.31), (fore, 1, 0.19))] + [tip] + [p + s * side * q * w + up * q * 0.07 for p, s, w in ((fore, -1, 0.19), (mid, -1, 0.31), (mid - way * q * 0.22, -1, 0.24))]
    co = np.stack([*rim, mid], 1).reshape(-1, 3)
    tone = r.choice(3, n, p=(0.38, 0.42, 0.20))
    for t in range(3):
        k = np.nonzero(tone == t)[0] * 9
        faces = np.concatenate([np.stack([k + i, k + (i + 1) % 8, k + 8], 1) for i in range(8)])
        mesh = kit.raw_mesh(f"{name}-{t}", co, faces, hue(tones[t], rough=0.6, mottle=0.12, worn=0, vary=0.06))
        kit.stand(mesh, (0, 0, 0), index=LITTLE)


def side_hedge(side):
    r = np.random.default_rng(80 + side)
    places, facings, sizes = [], [], []
    y = NEAR
    while y < TURN:
        far = max(0.35, y / AHEAD) ** 0.5
        step = 0.030 * far
        big = 0.050 * max(1.0, (y / AHEAD) ** 0.35)
        n = int(TALL / (0.018 * far))
        v = r.uniform(0, 1.02, n)
        for u in v:
            places.append(on(side, u, y + r.uniform(-0.5, 0.5) * step))
            facings.append(out(side, u))
            sizes.append(big)
        y += step
    places, facings, sizes = np.array(places), np.array(facings), np.array(sizes)
    keep = clear_of_eyes(places)
    leaves(f"lane-hedge-{side}", places[keep], facings[keep], sizes[keep], 90 + side)
    s = Shape(f"lane-dark-{side}").use(hue("#16302e", worn=0, vary=0))
    vs, ys = np.linspace(0, 1.03, 9), np.linspace(NEAR - 0.2, TURN + 0.4, 12)
    grid = [[tuple(np.array(on(side, v, y)) - out(side, v) * 0.03 * np.array((1, 0, 1))) for v in vs] for y in ys]
    s.sheet(grid, both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def far_hedge():
    r = np.random.default_rng(83)
    n, tall = 9000, TALL * 0.92
    places = np.stack([r.uniform(-HALF - 0.1, HALF + 0.1, n), np.full(n, TURN), r.uniform(0, tall, n)], 1)
    leaves("lane-end", places, np.tile((0.0, -1.0, 0.1), (n, 1)), np.full(n, 0.075), 93)
    s = Shape("lane-end-dark").use(hue("#16302e", worn=0, vary=0)).box((0, TURN + 0.10, tall / 2), (2 * HALF + 0.3, 0.12, tall), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def eyes():
    """Green, slit, each pair looking at us from a gap in the leaves."""
    for i, (x, y, z, k, tilt) in enumerate(eye_spots()):
        s = Shape(f"lane-eyes-{i}")
        for e in (-1, 1):
            s.use(hue("#c8f06a", second="#e9ff9f", glow=1.0, mottle=0.04, worn=0, vary=0)).ball((e * 1.25 * k, 0, 0), 0.92 * k, (1.0, 0.35, 0.78), 3)
            s.use(hue("#16241e", worn=0, vary=0)).ball((e * 1.25 * k, -0.24 * k, 0), 0.52 * k, (0.34, 0.35, 1.25), 3)
        o = kit.stand(s.mesh(), (x, y, z), index=LITTLE)
        o.rotation_euler = (0, tilt, 0)
        o.visible_shadow = False


def stand():
    side_hedge(-1)
    side_hedge(1)
    far_hedge()
    eyes()
