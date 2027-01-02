"""Lily pads with their notch and ribs, and the lotus that stands on some."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape, hue
from mathutils import Matrix, Vector

GREENS = (("#6fae5a", "#a4cc70"), ("#82bb5e", "#b6d880"), ("#5c9d57", "#8fc06a"))
PETALS = (("#f29ab4", "#fbd0da"), ("#fdf3e6", "#ffffff"))


def pad(s, r, seed, rim=0.10):
    notch, (low, lit) = s.rnd.uniform(0, math.tau), GREENS[seed % 3]
    s.use(hue(low, second=lit, mottle=0.12, bump=0.1, worn=0, vary=0.04, tips=("#cadd86", r * 0.84, r)))
    spokes = [notch + 0.16 + k * (math.tau - 0.32) / 40 for k in range(41)]
    lift = lambda u, a: r * (0.03 + rim * u ** 7 + 0.016 * u * math.cos(a * 11))
    s.sheet([[(r * u * math.cos(a), r * u * math.sin(a), lift(u, a)) for a in spokes] for u in (1.0, 0.95, 0.8, 0.5, 0.06)])
    s.use(hue("#a9d07a", worn=0, vary=0, bump=0))
    for k in range(9):
        a = spokes[2 + k * 4 + k // 2]
        s.tube([(r * u * math.cos(a), r * u * math.sin(a), lift(u, a) + 0.004 * r) for u in (0.08, 0.4, 0.8)], [0.016 * r, 0.011 * r, 0.004 * r], 5)


def petal(s, turn, lean, long, wide):
    """Pointed, hollow, opening outward."""
    out, n = [], 7
    for k in range(n + 1):
        u = k / n
        half = wide * math.sin(math.pi * min(1, 0.16 + 0.84 * u)) ** 0.75
        reach, up = long * u * math.sin(lean * (0.55 + 0.45 * u)), long * u * math.cos(lean * (0.55 + 0.45 * u))
        out.append([(reach - 0.35 * abs(v) * half, v * half, up + 0.28 * abs(v) * half) for v in (-1, -0.5, 0, 0.5, 1)])
    kept = s.m.copy()
    s.m = kept @ Matrix.Rotation(turn, 4, "Z")
    s.sheet(out)
    s.m = kept


def lotus(s, at, r, colour, glow=0.05):
    kept = s.m.copy()
    s.m = kept @ Matrix.Translation(Vector(at))
    for ring, (many, lean, long) in enumerate(((10, 1.32, 1.0), (8, 0.92, 0.94), (6, 0.48, 0.80))):
        low, lit = colour
        s.use(hue(lit if ring == 0 else low, second=lit, mottle=0.06, bump=0.03, worn=0, vary=0.02, glow=glow))
        for k in range(many):
            petal(s, (k + 0.5 * ring) * math.tau / many, lean, r * long, r * 0.27)
    s.use(hue("#ffd050", second="#ffe48a", worn=0, vary=0)).ball((0, 0, 0.22 * r), 0.20 * r, (1, 1, 0.8), 2)
    s.m = kept


def drifts(pool, groups, size, keep=0.90, seed=470, flat=1.0, taken=(), glow=0.05, face=0.0):
    """Pads in drifts of (across, row, how many, how far across, how far up the
    picture); none lies on another or past `keep` of the water. `size(row, r)`:
    a pad's radius in picture units; `flat`: how much flatter than round a pad
    shows; `taken`: where others lie already (across, row, radius); `glow`: light
    through the petals, for a place where the sun is behind them; `face`: how far
    (degrees) each pad turns its top to an eye that looks along the water."""
    r, laid = np.random.default_rng(seed), list(taken)
    for cx, cy, many, wide, high in groups:
        got = tries = 0
        while got < many and tries < 400:
            tries += 1
            u, row = cx + (r.random() - 0.5) * 2 * wide, cy + (r.random() - 0.5) * 2 * high
            q = size(row, r.random())
            if pool.inside(u + math.copysign(q, u - pool.x), row) > keep:
                continue
            if any(math.hypot(u - v, (row - w) * flat) < q + p + 5 for v, w, p in laid):
                continue
            laid.append((u, row, q))
            got += 1
    level = pool.level * pool.size
    for i, (u, row, q) in enumerate(laid[len(taken):]):
        away = pool.camera.away_at(row, level)
        k, (x, y) = away / pool.camera.focal, pool.camera.spot(u, away)
        s = Shape("pad", i)
        tip = math.radians(face)
        s.m = Matrix.Translation((0, 0, math.sin(tip))) @ Matrix.Rotation(tip, 4, "X")
        pad(s, 1.0, i, rim=0.03 if face else 0.10)
        if i % 5 in (1, 3):
            lotus(s, (0.12, -0.05, 0.05), 0.62, PETALS[i % 3 == 0], glow)
        kit.stand(s.mesh(), (x, y, level + 0.004 * pool.size), q * k, 0, THING)
