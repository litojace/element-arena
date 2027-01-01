"""Bamboo, made once for the planters, the grove and the vases: jointed stems,
twigs from every other joint, and long leaves that hang in fans."""
import math

import courtkit  # noqa: F401
import kit

from . import palette as P
from .build import at


def greens(tones):
    return [kit.hue(c, rough=0.7, mottle=0.12, grain=20, bump=0.05, worn=0, vary=0.06) for c in tones]


def leaf(s, foot, way, droop, long, wide=0.15):
    """One leaf from `foot` (units): `way` the angle it points in the drawing,
    `droop` how far its tip sinks, folded along its rib."""
    c, n = math.cos(way), math.sin(way)
    rows = []
    for t, h in ((0, 0.10), (0.22, 0.9), (0.5, 1.0), (0.78, 0.62), (1, 0.03)):
        x, z = c * long * t, n * long * t - droop * long * t * t
        half = long * wide * h / 2
        rows.append([(foot[0] + x - n * half * v, foot[1] - 0.18 * long * t + 0.5 * half * abs(v), foot[2] + z + c * half * v) for v in (-1, 0, 1)])
    return s.sheet(rows, smooth=False)


def fan(s, foot, way, long, leaf_tones, many=4, keep=None):
    """Leaves from one joint, hanging: the middle one the longest. `keep` may
    refuse one by where its tip ends."""
    for i in range(many):
        turn = (i - (many - 1) / 2) * 0.52 + s.rnd.uniform(-0.14, 0.14)
        size = long * (1 - 0.18 * abs(i - (many - 1) / 2)) * s.rnd.uniform(0.85, 1.1)
        a = way + turn
        tip = foot[0] + math.cos(a) * size, foot[1], foot[2] + math.sin(a) * size - 0.25 * size
        if keep and not keep(tip):
            continue
        s.use(leaf_tones[s.rnd.randrange(len(leaf_tones))])
        leaf(s, foot, a, 0.25, size)


def stem(s, x, y, low, high, r, lean=0.0, tone=0, gap=17.0):
    """A jointed stem from `low` to `high` (drawn px), leaning `lean` px at its
    top; returns its joints (px: x, up)."""
    joints = []
    up, k = low, 0
    there = lambda u: x + lean * ((u - low) / max(1, high - low)) ** 1.7
    while up < high - 2:
        top = min(high, up + gap * (0.72 + 0.10 * min(k, 5)))
        thick = lambda u: r * (1 - 0.45 * (u - low) / max(1, high - low)) / 100
        a, b = at(there(up), y, up), at(there(top), y, top)
        s.use(P.culm(tone)).tube([a, tuple((p + q) / 2 for p, q in zip(a, b)), b], [thick(up) * 1.04, thick(up) * 0.94, thick(top) * 1.04], 10)
        if top < high - 2:
            c = at(there(top), y, top)
            s.use(P.joint()).tube([(c[0], c[1], c[2] - 0.006), (c[0], c[1], c[2] + 0.008)], thick(top) * 1.17, 10)
            joints.append((there(top), top))
        up, k = top, k + 1
    return joints


def plant(s, x, y, low, high, r, tones, lean=0.0, tone=0, gap=17.0, first=0.35, long=24, keep=None, many=4, arch=0.0):
    """A whole stem with its twigs and leaves, from `first` of its height up;
    `arch`: how far (px) a thin tip bends over at its top."""
    made = stem(s, x, y, low, high, r, lean, tone, gap)
    side = s.rnd.choice((-1, 1))
    for jx, up in [*made, (x + lean, high)]:
        if (up - low) / (high - low) < first:
            continue
        if arch and up >= high:
            tip_over(s, jx, y, high, r, math.copysign(arch, lean or 1), tones, long, tone)
            continue
        for way in ((side,) if up < high and not arch else (-1, 1)):
            reach = long * s.rnd.uniform(0.25, 0.7)
            rise = s.rnd.uniform(0.15, 0.7)
            a = at(jx, y, up)
            b = at(jx + way * reach * math.cos(rise), y + s.rnd.uniform(-3, 4), up + reach * math.sin(rise))
            if keep and not keep(b):
                b = at(jx + way * 4, y, up + 2)
            s.use(P.culm(tone)).tube([a, b], [0.007, 0.004], 5)
            for base, out in ((b, 1.0), (tuple((p + q) / 2 for p, q in zip(a, b)), 0.8)):
                fan(s, base, -0.25 if way > 0 else math.pi + 0.25, long * out / 100, tones, many, keep)
        side = -side
    return s


def tip_over(s, x, y, high, r, arch, tones, long, tone):
    """The thin top of a grown stem: it bends over, a small fan at each joint."""
    way = math.copysign(1, arch)
    points = [at(x + arch * t ** 1.5, y, high + abs(arch) * 1.1 * (t - 0.42 * t * t)) for t in (0, 0.25, 0.5, 0.75, 1)]
    s.use(P.culm(tone)).tube(points, [r * k / 100 for k in (0.55, 0.42, 0.30, 0.20, 0.10)], 8)
    for n, foot in enumerate(points[1:]):
        out = way if n % 2 else -way
        fan(s, foot, (0 if out > 0 else math.pi) - out * 0.55, long * (0.72 - 0.08 * n) / 100, tones, 3)
    fan(s, points[-1], (0 if way > 0 else math.pi) - way * 0.75, long * 0.62 / 100, tones, 3)


def clump(s, x, y, up, wide, tall, tones, many, keep=None):
    """Dwarf bamboo: short, all leaves."""
    for _ in range(many):
        dx, h = s.rnd.gauss(0, wide / 3), tall * s.rnd.uniform(0.35, 1.0)
        foot = at(x + dx, y + s.rnd.uniform(-3, 3), up + h)
        if keep and not keep(foot):
            continue
        s.use(P.culm(0)).tube([at(x + dx * 0.5, y, up), foot], [0.006, 0.004], 5)
        fan(s, foot, math.pi / 2 - dx / wide * 2.6, 0.20 * s.rnd.uniform(0.8, 1.15), tones, 4, keep)


