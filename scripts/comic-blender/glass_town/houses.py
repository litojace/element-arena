"""The avenue's glass houses: a low wall of marble, panes from it to the eaves
with their curtains drawn, a glass gable with half a sun in it."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from promenade import palette as P
from promenade.land import marble
from promenade.props import gilt

import promenade_plan as plan

CURTAINS = ("#e3a48c", "#e8c878", "#9cc4b4", "#b9a6d8", "#e7b7bf", "#a9bfdc")
SILL, HEAD, PANE = 58, 0.74, 118   # the low wall, where the upper lights begin, a pane's width


def frame():
    return hue("#fffaf0", second="#f8ecd6", mottle=0.04, bump=0.08, glow=0.10, worn=0.2, vary=0)


def glass(lit):
    return hue("#ffd98a", second="#fff0c0", rough=0.2, glow=0.85, mottle=0.06, worn=0, vary=0) if lit else hue("#a8dbe2", second="#e2f8f8", rough=0.12, mottle=0.06, bump=0.0, glow=0.16, worn=0, vary=0)


def curtain(col, lit):
    if lit:
        return hue(col, second="#ffd890", mottle=0.10, grain=5, glow=0.42, worn=0, vary=0)
    return hue(col, second=col, mottle=0.04, bump=0.05, glow=0.16, worn=0, vary=0)


def folds(s, a, b, z0, z1, wide=0.055, deep=0.020):
    """A curtain hung in folds from a to b, facing the right of that way."""
    long = math.hypot(b[0] - a[0], b[1] - a[1])
    n = max(1, round(long / wide))
    nx, ny = (b[1] - a[1]) / long, -(b[0] - a[0]) / long
    line = []
    for i in range(n * 6 + 1):
        u = i / (n * 6)
        w = deep * math.sin(u * n * math.tau) * (0.75 + 0.25 * math.sin(u * 9))
        line.append((a[0] + (b[0] - a[0]) * u + w * nx, a[1] + (b[1] - a[1]) * u + w * ny))
    s.sheet([[(x, y, z) for x, y in line] for z in (z0, z1)])


def wall(s, a, b, high, cloth, lit, panes, how):
    """One wall of panes from a to b, seen from the right of that way."""
    u = plan.UNIT
    z0, z1, zh = SILL / u, high / u, SILL / u + (high - SILL) * HEAD / u
    long = math.hypot(b[0] - a[0], b[1] - a[1])
    way = ((b[0] - a[0]) / long, (b[1] - a[1]) / long)
    out = (way[1], -way[0])
    turn = math.atan2(way[1], way[0])
    spot = lambda along, off: (a[0] + way[0] * along + out[0] * off, a[1] + way[1] * along + out[1] * off)
    box = lambda along, off, z, size, c=0.006: s.box((*spot(along, off), z), size, c, (0, 0, turn))
    s.use(marble(1))
    box(long / 2, 0.0, z0 / 2, (long + 0.06, 0.10, z0), 0.012)
    s.use(marble(0))
    box(long / 2, 0.02, z0, (long + 0.10, 0.15, 0.040), 0.010)
    step = long / panes
    for i in range(panes):
        s.use(cloth)
        p, q = i * step, (i + 1) * step
        if how == "open":  # drawn aside: the dark of the room between
            s.use(hue("#4a2c34" if not lit else "#ffcf86", second="#6a4044" if not lit else "#ffe6b0", glow=0.75 if lit else 0.0, worn=0, vary=0))
            s.sheet([[(*spot(k, -0.10), z) for k in (p, q)] for z in (z0, zh)], smooth=False)
            s.use(cloth)
            folds(s, spot(p, -0.05), spot(p + step * 0.24, -0.05), z0, zh)
            folds(s, spot(q - step * 0.24, -0.05), spot(q, -0.05), z0, zh)
        else:
            folds(s, spot(p, -0.05), spot(q, -0.05), z0, zh)
        s.use(glass(lit)).sheet([[(*spot(k, -0.02), z) for k in (p, q)] for z in (zh, z1)], smooth=False)
    s.use(frame())
    for i in range(panes + 1):
        box(i * step, 0.0, (z0 + z1) / 2, (0.045, 0.060, z1 - z0))
    for z in (zh, z1):
        box(long / 2, 0.01, z, (long + 0.06, 0.075, 0.050), 0.008)
    s.use(gilt())
    box(long / 2, 0.035, z1 + 0.030, (long + 0.10, 0.09, 0.022), 0.005)


def roof(s, x0, x1, y0, y1, wall_, up, lit):
    u = plan.UNIT
    z, top, mid, over = wall_ / u + 0.03, (wall_ + up) / u + 0.03, (x0 + x1) / 2, 0.09
    w = (x1 - x0) / 2
    pale = hue("#ffe2a4", second="#fff4d4", glow=0.6, worn=0, vary=0) if lit else hue("#c2e8ec", second="#f2fffc", rough=0.12, mottle=0.06, bump=0.0, glow=0.20, worn=0, vary=0)
    s.use(pale).slab([(x0, z), (x1, z), (mid, top)], y0, y0 + 0.05)
    for side in (-1, 1):
        s.use(glass(lit)).sheet([[(mid + side * (w + over), y, z - over * (top - z) / w), (mid, y, top)] for y in ((y0 - over, y1 + over)[::-side])], smooth=False)
    s.use(frame())
    n = max(3, round((y1 - y0) / 0.9))
    for side in (-1, 1):
        for i in range(n + 1):
            y = y0 - over + i * (y1 - y0 + 2 * over) / n
            s.tube([(mid + side * (w + over), y, z + 0.02 - over * (top - z) / w), (mid, y, top + 0.02)], 0.034 if i in (0, n) else 0.018, 6)
    s.tube([(mid, y0 - over, top + 0.03), (mid, y1 + over, top + 0.03)], 0.034, 8)
    f, r = y0 - 0.012, 0.30 * w
    for i in range(1, 9):
        a = math.pi * i / 9
        q = 1 / (math.sin(a) / (top - z) + abs(math.cos(a)) / w)
        s.tube([(mid + r * math.cos(a), f, z + r * math.sin(a)), (mid + q * math.cos(a) * 0.97, f, z + q * math.sin(a) * 0.97)], 0.012, 5)
    s.use(hue(P.BUTTER, second="#ffe49a", glow=0.7 if lit else 0.12, worn=0, vary=0)).slab([(mid + r * math.cos(a), z + r * math.sin(a)) for a in [math.pi * i / 20 for i in range(21)]], f - 0.022, f + 0.01)
    s.use(gilt()).tube([(mid + r * math.cos(a), f - 0.012, z + r * math.sin(a)) for a in [math.pi * i / 20 for i in range(21)]], 0.016, 6)
    s.lathe([(0.030, 0.0), (0.042, 0.05), (0.016, 0.09), (0.004, 0.20)], 12, (mid, y0 - over, top + 0.03))


def house(spec, col, lit=False, how="drawn", seed=1):
    side, x, wide, near, far, high, up = spec
    s = Shape("glass-house", seed)
    a, b = sorted((side * x / plan.UNIT, side * (x + wide) / plan.UNIT))
    y0, y1 = plan.at(0, near)[1], plan.at(0, far)[1]
    cloth = curtain(col, lit)
    wall(s, (a, y0), (b, y0), high, cloth, lit, max(3, round(wide / PANE)), how)
    deep = max(3, round((y1 - y0) / 1.1))
    if side < 0:
        wall(s, (b, y0), (b, y1), high, cloth, lit, deep, how)
    else:
        wall(s, (a, y1), (a, y0), high, cloth, lit, deep, how)
    roof(s, a, b, y0, y1, high, up, lit)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def row(lit=lambda near: False, how="drawn"):
    for i, spec in enumerate(plan.HOUSES):
        house(spec, CURTAINS[i % len(CURTAINS)], lit(spec[3]), how, i)
