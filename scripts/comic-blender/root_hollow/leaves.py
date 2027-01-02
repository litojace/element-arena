"""Dry leaves by the hundred: two halves off a rib, curled, on a bank of
litter; and the light that falls on them from in front."""
import math

import trailkit  # noqa: F401
import kit
import lamps
import numpy as np
from kinds import THING
from kit import Shape, hue
from mathutils import Euler
from noise import fbm, mix, rgb
from roots_deep.views import PANEL, world
from roots_hours import DARK

F = np.float32
MIDDLE, GLOW = 1800, 560      # where the comic's own glow lies on them
sides = lambda unit, wide: 1 - np.exp(-(((unit - MIDDLE) / wide) ** 2))


to_hex = lambda c: "#" + "".join(f"{round(float(v) * 255):02x}" for v in c)


def dry(n, dull=0):
    """Mostly brown and gold, a few still green; `dull`: 0 in the glow, 2 far out
    of it, grayer and darker."""
    c, d = (("#a88b4c", "#80683a"), ("#bb9c58", "#8d7340"), ("#94783f", "#6d5733"), ("#b08d56", "#85683f"), ("#a99355", "#7f7040"), ("#8a9a5c", "#68794a"))[n]
    c, d = (to_hex(mix(rgb(x), rgb("#6b6058"), 0.22 + 0.24 * dull) * (1.0 - 0.17 * dull)) for x in (c, d))
    return hue(c, second=d, mottle=0.24, grain=16, bump=0.3, rough=0.75, worn=0.2, vary=0.05)


def leaf(kind, seed, dull=0):
    """One leaf, one long, lying with its face up."""
    s = Shape("dry-leaf", seed)
    r = s.rnd
    fold, curl, bend, wide = r.uniform(0.10, 0.34), r.uniform(0.05, 0.40), r.uniform(-0.16, 0.16), r.uniform(0.20, 0.27)
    half = lambda t: wide * math.sin(math.pi * min(1.0, t * 1.03) ** 0.78) * (1 + 0.05 * math.sin(t * 40 + seed))
    rib = lambda t: (t - 0.5, bend * t * t, -curl * (t - 0.45) ** 2 + 0.02 * math.sin(t * 6 + seed))
    s.use(dry(kind, dull))
    for side in (-1, 1):
        rows = []
        for i in range(17):
            t = i / 16
            x, y, z = rib(t)
            row = [(x + 0.10 * v * half(t), y + side * v * half(t), z + v * half(t) * (0.9 * fold + 0.7 * fold * v) + 0.010 * math.sin(t * 50) * v) for v in np.linspace(0, 1, 7)]
            rows.append(row if side > 0 else row[::-1])
        s.sheet(rows)
    s.use(hue(("#c9ad72", "#9c8a66", "#776b58")[dull], worn=0.2, vary=0)).tube([(-0.64, -0.02, 0.02)] + [tuple(a + b for a, b in zip(rib(i / 9), (0, 0, 0.006))) for i in range(10)], [0.009] * 3 + [0.008, 0.007, 0.006, 0.005, 0.004, 0.003, 0.002, 0.001], 6)
    return s.mesh()


def bank(top, near, far, seed):
    """The litter under them: from its crest, `far` off, down toward us."""
    units = np.arange(-160, 3761, 12, F)
    v = np.linspace(0, 1, 50, dtype=F)[:, None]
    lump = fbm((50, len(units)), (9, 70), seed, 5) - 0.5
    row = (top(units)[None] + 26 + (fbm((3, len(units)), (2, 60), seed + 1, 4)[1] - 0.5) * 70) * (1 - v) + 1060 * v
    d = far + (near - far) * v + lump * 0.35
    x, z = (units - 1800)[None] / PANEL.focal * d, PANEL.eye - (row - PANEL.horizon) * d / PANEL.focal
    n = len(units)
    k = np.arange(49)[:, None] * n + np.arange(n - 1)[None]
    made = kit.painted("leaf-litter", "#5d4a34", second="#3c2e28", mottle=0.3, grain=26, bump=1.0, worn=0, vary=0)
    kit.stand(kit.raw_mesh("leaf-litter", np.stack([x, d, z], -1).reshape(-1, 3).astype(F), np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4), made), (0, 0, 0), index=THING)


def heaped(top, deep, near, far, many, long, seed):
    """Dropped anywhere on the bank, the lower ones over the upper ones."""
    r = np.random.default_rng(seed)
    kinds = [[leaf(k, seed + 10 * k + j, dull) for k in range(6) for j in range(4)] for dull in range(3)]
    for i in range(many):
        unit = MIDDLE + (r.random(3).sum() - 1.5) * 1900
        v = (i + r.random()) / many
        row = float(top(unit)) + v * deep
        d = far + (near - far) * (row - float(top(unit))) / (1060 - float(top(unit))) - r.uniform(0.02, 0.10)
        size = long * r.uniform(0.62, 1.2) * d / PANEL.focal
        kind = 5 if r.random() < 0.13 else int(r.integers(5))
        dull = int(np.clip(np.hypot((unit - MIDDLE) / 620, (row - GLOW) / 400) + r.normal(0, 0.12) - 0.15, 0, 2))
        o = kit.stand(kinds[dull][kind * 4 + int(r.integers(4))], world(unit, row, d), size, index=THING)
        # tipped toward us as the bank is, each a little its own way
        lean = Euler((math.radians(52) + r.normal(0, 0.33), r.normal(0, 0.30), 0)).to_quaternion()
        o.rotation_mode, o.rotation_quaternion = "QUATERNION", lean @ Euler((0, 0, r.uniform(0, math.tau))).to_quaternion()


def light():
    """From in front, a little above: the middle is lit, the dark closes in."""
    lamps.light((0.0, 3.4, 1.9), 330, "#ffe8c8", 0.35)
    DARK.light(0.22)
