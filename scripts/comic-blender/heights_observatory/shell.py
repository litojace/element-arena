"""The room itself: marble walls with a gold ring, the plum dome over them
with its gilded ribs, open along one slit, and the flagged floor."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from heights import palette as P
from heights.crescent import star
from heights.props import marble
from kinds import PAVING, THING
from kit import Shape, hue
from paved import courses
from things import gold

from .views import DOME, MIDDLE, R, RING

SLIT = (math.atan2(0.78, -0.62), 0.92)  # which way it opens, half its width
OPEN = (math.pi * -0.14, math.pi * 1.14)  # the wall stands this far round; in front we look in


def round_at(a, r, z):
    return r * math.cos(a), MIDDLE + r * math.sin(a), z


def walls():
    s = Shape("room-wall", 2)
    turn = np.linspace(*OPEN, 140)
    s.use(hue("#cdbfe4", second="#e6dcf4", blocks=(0.42, 0.170, "#8c7cb4", R), mottle=0.10, grain=14, worn=0.15, vary=0))
    s.sheet([[(R * math.cos(a), R * math.sin(a), z) for a in turn[::-1]] for z in np.linspace(-0.06, RING + 0.02, 6)])
    kit.stand(s.mesh(), (0, MIDDLE, 0), index=THING)
    s = Shape("room-bands", 3)
    band = lambda z0, z1, out: s.sheet([[round_at(a, R - o, z) for a in turn[::-1]] for o, z in ((0.0, z0), (out, z0 + 0.008), (out, z1 - 0.008), (0.0, z1))], smooth=False)
    s.use(marble(1))
    band(-0.05, 0.085, 0.030)
    s.use(gold())
    band(RING - 0.040, RING + 0.050, 0.070)
    band(RING - 0.085, RING - 0.062, 0.028)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def dome_at(a, up):
    """A spot of the dome: `a` round it, `up` from the ring (0) to the crown (1)."""
    t = up * math.pi / 2
    return round_at(a, (R - 0.02) * math.cos(t), RING + 0.04 + DOME * math.sin(t))


def in_slit(p, more=0.0):
    a, half = SLIT
    dx, dy = p[0], p[1] - MIDDLE
    along, side = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
    return abs(side) < half + more and along > -0.45


def dome():
    s = Shape("dome", 4)
    s.use(hue("#4e3f92", second="#64539f", mottle=0.16, grain=8, worn=0, vary=0))
    turns, ups = np.linspace(0, math.tau, 541), np.linspace(0, 0.999, 120)
    grid = [[dome_at(a, u) for a in turns] for u in ups]
    v = [p for row in grid for p in row]
    n = len(turns)
    f = [(j * n + i + 1, j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1) for j in range(len(ups) - 1) for i in range(n - 1) if not in_slit(grid[j][i], 0.035)]
    s.add(v, f, True)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("dome-ribs", 5).use(gold())
    for i in range(24):
        a = (i + 0.5) * math.tau / 24
        path = [p for p in (dome_at(a, u) for u in np.linspace(0, 0.97, 40)) if not in_slit(p, 0.04)]
        if len(path) > 3:
            s.tube(path, 0.016, 6)
    for up in (0.34, 0.66):
        run = []
        for a in np.linspace(0, math.tau, 181):
            p = dome_at(a, up)
            if in_slit(p, 0.04):
                if len(run) > 3:
                    s.tube(run, 0.010, 6)
                run = []
            else:
                run.append(p)
        if len(run) > 3:
            s.tube(run, 0.010, 6)
    shutters(s)
    lit = hue("#ffe6a0", glow=0.5, worn=0, vary=0)
    s.use(lit)
    for i in range(170):
        a, up = s.rnd.uniform(0, math.pi), s.rnd.uniform(0.04, 0.8)
        p = dome_at(a, up)
        if in_slit(p, 0.20):
            continue
        s.move((p[0] * 0.985, MIDDLE + (p[1] - MIDDLE) * 0.985, p[2] - 0.01), (0, 0, a - math.pi / 2))
        star(s, (0, 0, 0), s.rnd.choice((0.012, 0.016, 0.026)), 0.006)
        s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def shutters(s):
    """The slit's gilded jambs, from the ring over the crown."""
    a, half = SLIT
    c, k = math.cos(a), math.sin(a)

    def at(along, w, thick):
        """A spot of the dome by the slit's own axes, `thick` in from it."""
        up = DOME * math.sqrt(max(0.0, 1 - (along * along + w * w) / (R * R)))
        in_ = 1 - thick
        return in_ * (along * c - w * k), MIDDLE + in_ * (along * k + w * c), RING + 0.04 + in_ * up

    s.use(gold())
    for side in (-1, 1):
        near, far = side * (half - 0.02), side * (half + 0.11)
        reach = [math.sqrt(R * R - w * w) for w in (near, far)]
        rows = []
        for t in np.linspace(-0.15, math.pi / 2, 70):
            n, f = (r * math.sin(t) for r in reach)
            rows.append([at(n, near, -0.01), at(n, near, 0.045), at(f, far, 0.045), at(f, far, -0.01)])
        s.sheet(rows, smooth=False)


def floor():
    s = Shape("room-floor", 6)
    s.use(hue("#5a4a86", worn=0, vary=0)).add([(-4, 3, -0.03), (4, 3, -0.03), (4, 9, -0.03), (-4, 9, -0.03)], [(0, 1, 2, 3)])
    tones = [hue(c, second="#a493d2", mottle=0.14, grain=13, worn=0.3, vary=0.03) for c in ("#8d7cc0", "#8473b8", "#9786c8")]
    courses(s, -3.4, 3.4, 3.6, MIDDLE + R + 0.1, 11, 0.62, tones, gap=0.020, uneven=0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def stand():
    walls()
    dome()
    floor()
