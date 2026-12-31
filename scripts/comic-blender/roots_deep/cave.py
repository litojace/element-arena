"""The round hole in the earth: its wall with stones and amber in it, its
trodden floor and the Coliseum's slabs overhead."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from kit import Shape, hue
from noise import fbm, smooth
from paving import round_floor
from roots import palette as P
from roots.earth import amber, stone

from .views import PANEL, ROOF, lying

F = np.float32
MIDDLE, SIDES = 589.5, 661.5        # the row of the wall's foot (roots-frame.ts HALL.foot)


def foot(unit):
    """The row where the wall meets the floor."""
    out = np.minimum(1, np.abs(np.asarray(unit, float) - 1800) / 1800)
    return SIDES + (MIDDLE - SIDES) * np.sqrt(1 - out ** 2)


def away(unit):
    return PANEL.away_at(foot(unit))


def on_wall(unit, row, before=0.0):
    """The place in the land where the wall shows here; `before` it."""
    d = float(away(unit)) - before
    x, y = PANEL.spot(unit, d)
    return x, y, PANEL.eye - (row - PANEL.horizon) * d / PANEL.focal


def faces_us(unit):
    """Which way a thing set against the wall is turned."""
    (x0, y0, _), (x1, y1, _) = on_wall(unit - 60, 500), on_wall(unit + 60, 500)
    return math.atan2(y1 - y0, x1 - x0)


@dataclass(frozen=True)
class Hole:
    """Dug into the wall: its middle, half its size, how deep it goes."""
    unit: float
    row: float
    wide: float
    high: float
    deep: float = 1.5
    square: bool = False    # upright sides, for a doorway


def earth():
    return kit.painted("deep-earth", "#75594a", second="#4a3634", strata=("#8a6b56", 3.4), mottle=0.24, grain=13, bump=0.6, worn=0.10, vary=0)


def wall(holes=(), seed=61, top=ROOF + 0.12):
    """Packed earth in beds, seen from inside; pushed back where a hole goes in."""
    units = np.arange(-140, 3741, 6, F)
    rows = 150
    v = np.linspace(0, 1, rows, dtype=F)[:, None]
    lump = fbm((rows, len(units)), (9, 46), seed, 5) - 0.5
    clod = fbm((rows, len(units)), (26, 150), seed + 1, 3) - 0.5
    d = away(units).astype(F)[None]
    z = -0.12 + (top + 0.12) * v
    back = d + lump * 0.42 + clod * 0.05
    seen = PANEL.horizon + PANEL.focal * (PANEL.eye - z) / d
    for h in holes:
        across, up = np.abs(units[None] - h.unit) / h.wide, (seen - h.row) / h.high
        off = np.maximum(across, np.abs(up)) if h.square else np.hypot(across, up)
        back = back + h.deep * smooth(1.08, 0.90, off + lump * 0.25)
        x0, y0 = PANEL.spot(h.unit, float(away(h.unit)) + h.deep * 0.72)
        r = float(away(h.unit)) / PANEL.focal
        dark = Shape("in-the-dark").use(hue("#1a1218", worn=0, mottle=0.05, vary=0))
        dark.box((x0, y0, PANEL.eye - (h.row - PANEL.horizon) * r), (h.wide * r * 2.2, 0.02, h.high * r * 2.2), 0.001)
        kit.stand(dark.mesh(), (0, 0, 0), index=GROUND)
    x = (units - 1800)[None] / PANEL.focal * back
    co = np.stack([x, np.broadcast_to(back, x.shape), z + 0 * x], -1).reshape(-1, 3)
    n = len(units)
    k = np.arange(rows - 1)[:, None] * n + np.arange(n - 1)[None]
    kit.stand(kit.raw_mesh("round-wall", co.astype(F), np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4), earth()), (0, 0, 0), index=THING)


def heave(x, y):
    """How the trodden floor rolls: next to nothing, a little more at the wall."""
    return 0.012 * np.sin(np.asarray(x) * 2.1 + 0.7) * np.cos(np.asarray(y) * 1.7) + 0.008 * np.sin(np.asarray(x) * 5.3 + np.asarray(y) * 3.1)


def floor(seed=71):
    xs, ys = np.arange(-8, 8.01, 0.035, F), np.arange(4.2, 17, 0.035, F)
    x, y = np.meshgrid(xs, ys)
    shape = x.shape
    z = heave(x, y) + (fbm(shape, (60, 74), seed, 4) - 0.5) * 0.030 + (fbm(shape, (9, 11), seed + 1, 3) - 0.5) * 0.045
    n = len(xs)
    k = np.arange(len(ys) - 1)[:, None] * n + np.arange(n - 1)[None]
    made = kit.painted("deep-floor", "#86695a", second="#654c45", mottle=0.22, grain=16, bump=0.8, worn=0.05, vary=0)
    kit.stand(kit.raw_mesh("deep-floor", np.stack([x, y, z], -1).reshape(-1, 3).astype(F), np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4), made), (0, 0, 0), index=GROUND)
    crumbs(seed)


def old_paving(middle, rings):
    """What is left of the oldest floor: ring on ring of flags, most of it
    under the trodden earth."""
    flag = lambda n: hue(("#8d7a70", "#84726c", "#968374")[n % 3], second="#6f5c58", mottle=0.2, grain=14, bump=0.4, worn=0.3, vary=0)
    round_floor(*middle, rings, flag, 0.03, 0.006)


def crumbs(seed, many=120):
    s = Shape("floor-crumbs", seed)
    r = s.rnd
    clod = kit.painted("clod", P.EARTH_LIT, second=P.EARTH, mottle=0.2, worn=0.1, vary=0)
    for i in range(many):
        unit = r.uniform(-40, 3640)
        x, y, _ = lying(unit, float(foot(unit)) + 8 + r.random() ** 1.3 * (892 - float(foot(unit))))
        q = r.uniform(0.007, 0.022)
        s.use(stone(i) if i % 3 == 0 else clod).ball((x, y, float(heave(x, y)) + q * 0.2), q, (1.3, 1, 0.7), 1, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def seams(stones, ambers, seed=77):
    """What is bedded in the wall. Each seam: how high up the wall (0 to 1),
    from where to where across, how many."""
    s = Shape("bedded", seed)
    r = s.rnd
    for beds, gem in ((stones, False), (ambers, True)):
        for high, from_, to, many in beds:
            for i in range(many):
                unit = 3600 * (from_ + (to - from_) * (i + r.random() * 0.9) / many)
                size = (8 + r.random() * 12 if gem else 6 + r.random() ** 2 * 22) * float(away(unit)) / PANEL.focal
                x, y, _ = on_wall(unit, 500, 0.02)
                s.use(amber(0.22) if gem else stone(i)).ball((x, y, ROOF * (high + (r.random() - 0.5) * 0.07)), size, (1.25, 0.9, 0.85), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def slab_stone(n=0):
    """The Coliseum's floor from underneath: its sand stone."""
    return hue(("#a88c6c", "#9b8064", "#b39877")[n % 3], second=("#7f6853", "#8a7159", "#8d755c")[n % 3], mottle=0.22, grain=13, bump=0.55, worn=0.30, vary=0)


def ceiling(gone=lambda x, y: False, seed=841):
    """Slabs in rows, their edges toward us; some have come away."""
    s = Shape("overhead", seed)
    r = s.rnd
    y, j = 3.4, 0
    while y < 17:
        deep = 1.05
        x = -9.0 + (0.5 if j % 2 else 0.0) * 1.35
        while x < 9:
            wide = r.uniform(1.15, 1.5)
            middle = (x + wide / 2, y + deep / 2)
            up = ROOF + r.uniform(-0.010, 0.022)
            if not gone(*middle):
                if r.random() < 0.05:
                    up += 0.30                                    # its face has broken off
                s.use(slab_stone(r.randrange(3))).box((*middle, up + 0.25), (wide - 0.03, deep - 0.03, 0.50), 0.020, (r.uniform(-0.012, 0.012), r.uniform(-0.012, 0.012), 0))
            x += wide
        y, j = y + deep, j + 1
    s.use(kit.painted("over-the-slabs", P.EARTH_DARK, mottle=0.2, worn=0, vary=0)).box((0, 10, ROOF + 1.9), (22, 18, 0.1), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
