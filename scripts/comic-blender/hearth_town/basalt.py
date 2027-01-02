"""The mount behind the village: benches of basalt columns, the Wax Steps cut
up them, and the wax that ran down over the steps and set."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape
from noise import smooth
from peaks.steps import basalt, caps, wander, wax
from rocks import columns

from . import stuff


def bench(name, x0, x1, front, high, deep, r, seed, slope=0.9, cut=None):
    """A shelf of columns from x0 to x1, its front `front` away, lower toward
    both ends. `cut`: a span (from, to) where steps climb it."""
    def height(x, y):
        if y < front + wander(x, seed) * 0.8 or (cut and cut[0] < x < cut[1] and y < front + 0.75):
            return None
        ends = min(float(smooth(x0, x0 + slope, x)), float(smooth(x1, x1 - slope, x)))
        return high * (0.30 + 0.70 * ends)
    columns(name, height, (x0, x1, front - 0.2, front + deep), basalt(), caps(), r, seed)


def flight(s, x, y, foot, top, half, treads, deep=0.17):
    """Steps up from `foot` to `top`, their last tread at y, a low wall each
    side of them."""
    high = (top - foot) / treads
    pale = stuff.dressed()
    for i in range(treads):
        yy = y - (treads - 1 - i) * deep
        n = 3
        for k in range(n):
            s.use(pale[(i + k) % 2]).box((x + ((k + 0.5 + 0.12 * (i % 2)) / n - 0.5) * 2 * half, yy + 0.35, foot + high * (i + 0.5)), (2 * half / n - 0.010, 0.7, high), 0.012)
    s.use(stuff.wall_stones()[2])
    for side in (-1, 1):
        for i in range(0, treads, 2):
            yy, z = y - (treads - 1 - i) * deep, foot + high * (i + 2.0) + 0.05
            s.use(stuff.wall_stones()[(i // 2) % 3]).box((x + side * (half + 0.07), yy + deep * 0.5, (foot + z) / 2), (0.15, 2 * deep + 0.01, z - foot), 0.014)


def wax_fall(s, x, y, foot, top, half, out, seed):
    """Wax come down over a flight of steps in thick folds, `out` as far as the
    steps reach, and its pool."""
    rows = []
    for v in (i / 30 for i in range(31)):
        row = []
        for u in (j / 56 * 2 - 1 for j in range(57)):
            w = half * (1 - 0.14 * math.sin(math.pi * min(1, v * 1.1)) + 0.40 * max(0, v - 0.82) / 0.18)
            fold = abs(math.sin(u * 7.5 + 0.7 * math.sin(v * 4 + u * 3 + seed))) ** 0.6
            ledge = 0.5 + 0.5 * math.sin(v * 15 + 2.2 * math.sin(u * 4 + seed))
            bulge = 0.12 * math.sin(math.pi * v) + (0.17 * fold + 0.10 * ledge) * (0.35 + 0.65 * v)
            yy = y - out * v ** 0.9 - bulge * half * 1.6 + 0.30 * u ** 4 * half + 0.5 * max(0.0, 1 - v / 0.10)
            row.append((x + u * w, yy, foot + (top - foot) * (1 - v) + 0.06 * half * fold * (1 - v)))
        rows.append(row)
    s.use(wax()).sheet(rows[::-1])
    for i in range(13):
        a = math.pi * (1.0 + (i + 0.5) / 13)
        s.ball((x + half * 1.25 * math.cos(a), y - out - 0.02 + half * 0.55 * math.sin(a), foot), half * s.rnd.uniform(0.28, 0.44), (1.3, 1.0, 0.20), 3)
    s.ball((x, y - out - 0.05, foot), half * 1.2, (1.05, 0.55, 0.10), 3)


def lantern_terrace(x, y, foot, wide, cliff, seed=160, stair=0.16, tread=0.012):
    """The Sky Terrace from below: a sheer cliff of columns with steps up its
    face, a parapet, cold braziers along it. `stair`: half how wide those are;
    `tread`: how far each comes out."""
    from peaks.props import brazier
    half = wide / 2
    broken = lambda px: 1 - 0.55 * float(smooth(half * 0.93, half * 1.08, abs(px - x)))
    columns("terrace-cliff", lambda px, py: cliff * broken(px) if abs(px - x) < half * 1.08 else None, (x - half * 1.1, x + half * 1.1, y, y + 1.4), basalt(), basalt(), 0.10, seed, foot=foot)
    s = Shape("terrace-above", 2)
    flight(s, x, y - 0.16, foot, cliff + 0.02, stair, 26, tread)
    for side in (-1, 1):
        a, b = sorted((x + side * (stair + 0.06), x + side * half * 1.0))
        s.use(stuff.wall_stones()[1]).box(((a + b) / 2, y + 0.10, cliff + 0.10), (b - a, 0.16, 0.24), 0.016)
        s.use(stuff.dressed()[0]).box(((a + b) / 2, y + 0.08, cliff + 0.235), (b - a + 0.05, 0.26, 0.05), 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    cold = brazier(False, 9)
    for u in (-0.96, -0.52, -0.15, 0.15, 0.52, 0.96):
        if abs(u) * half < stair:
            continue
        kit.stand(cold, (x + u * half, y + 0.05, cliff + 0.20), 0.44, 0, THING)
