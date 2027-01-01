"""The Coliseum's masonry close to: walls of single cut stones in courses,
buttresses, copings, round arches. Every wall faces us (-y). Its stones are
the Vale's own (vale/props.py, `stone`), some weathered."""
import math

import trailkit  # noqa: F401
import kit
from kinds import PAVING
from kit import painted
from vale import palette as P
from vale import props
from vale.props import stone

from trails_end.things import field_stone

PROUD = 0.030  # how far a wall's stones stand out from their mortar


def weathered():
    return painted("wall-weathered", "#c4a87c", second="#a8906c", moss="#8a9550", mossy=0.55, mottle=0.2, grain=16, bump=0.5, worn=0.45)


def mortar():
    return painted("wall-mortar", P.STONE_JOINT, second="#76583e", grain=26, bump=0.4, worn=0, mottle=0.2)


def trim():
    return painted("wall-trim", P.STONE_LIT, second="#dcc08e", mottle=0.12, grain=18, bump=0.35, worn=0.4)


def any_stone(s, old=0.22):
    """One of the wall's stones; `old` of them have weathered."""
    return weathered() if s.rnd.random() < old else stone(s.rnd.randrange(2))


def courses(s, x0, x1, z0, z1, y, block=(0.52, 0.24), cut=None, old=lambda x, z: 0.22, lean=None, deep=0.16):
    """A wall's face from x0 to x1: stones of about `block`, each its own
    length, joints broken from course to course. `cut(z)` gives a span (from,
    to) that stays open there, or None; `y` may be a function of x."""
    at = y if callable(y) else lambda x: y
    n = max(1, round((z1 - z0) / block[1]))
    high = (z1 - z0) / n
    for j in range(n):
        z = z0 + (j + 0.5) * high
        gap = cut(z) if cut else None
        x = x0 - block[0] * s.rnd.uniform(0, 0.8)
        while x < x1:
            wide = block[0] * s.rnd.uniform(0.62, 1.35)
            a, b = max(x, x0), min(x + wide, x1)
            x += wide
            for u, v in (((a, b),) if not gap else ((a, min(b, gap[0])), (max(a, gap[1]), b))):
                if v - u < 0.05:
                    continue
                m = (u + v) / 2
                turn = math.atan2(at(v) - at(u), v - u)
                s.use(any_stone(s, old(m, z)))
                s.box((m, at(m) + deep / 2 - PROUD + s.rnd.uniform(-0.012, 0.012), z), (v - u - 0.018, deep, high - 0.018), 0.022, (0, 0, turn))


def coping(s, x0, x1, z, y, tall=0.15, out=0.10, long=0.95, deep=0.6):
    """Long capstones along a wall's top."""
    at = y if callable(y) else lambda x: y
    x = x0
    while x < x1:
        wide = min(long * s.rnd.uniform(0.8, 1.2), x1 - x)
        if x1 - x - wide < 0.25:
            wide = x1 - x
        m = x + wide / 2
        turn = math.atan2(at(x + wide) - at(x), wide)
        s.use(trim() if s.rnd.random() < 0.8 else weathered())
        s.box((m, at(m) + deep / 2 - out, z + tall / 2), (wide - 0.014, deep, tall), 0.025, (0, 0, turn))
        x += wide


def voussoirs(s, x, spring, half, y, band=0.32, n=17, deep=0.7, out=0.07):
    """An arch's ring of cut stones, the keystone a little prouder, and its
    jambs down to the ground (z = 0). Returns the keystone's middle."""
    for i in range(n):
        t0, t1 = math.pi * (i + 0.035) / n, math.pi * (i + 0.965) / n
        key = i == n // 2
        r1, front = half + band * (1.18 if key else 1.0), y - out - (0.05 if key else s.rnd.uniform(0, 0.015))
        s.use(trim() if i % 2 or key else stone(1))
        ring = [(x - r * math.cos(t), spring + r * math.sin(t)) for r, t in ((half, t0), (r1, t0), (r1, (t0 + t1) / 2), (r1, t1), (half, t1), (half, (t0 + t1) / 2))]
        v = [(u, front, z) for u, z in ring] + [(u, y + deep, z) for u, z in ring]
        s.add(v, [(0, 1, 2, 3, 4, 5)] + [((k + 1) % 6, k, k + 6, (k + 1) % 6 + 6) for k in range(6)])
    s.use(mortar())  # what shows between them
    arc = [math.pi * i / 40 for i in range(41)]
    s.sheet([[(x - r * math.cos(t), y - 0.02, spring + r * math.sin(t)) for t in arc] for r in (half + 0.01, half + band)], smooth=False)
    s.sheet([[(x - (half + 0.012) * math.cos(t), v, spring + (half + 0.012) * math.sin(t)) for t in arc] for v in (y - 0.02, y + deep)], smooth=False)
    for side in (-1, 1):
        s.sheet([[(x + side * (half + 0.012), v, z) for v in (y - 0.02, y + deep)] for z in (0, spring)], smooth=False)
        s.sheet([[(x + side * u, y - 0.02, z) for u in (half + 0.012, half + band * 1.1)] for z in (0, spring)], smooth=False)
    m = max(3, round(spring / 0.26))
    for side in (-1, 1):
        for j in range(m):
            s.use(trim() if j % 2 else stone(1))
            wide = band * (1.0 if j % 2 else 1.14)
            s.box((x + side * (half + wide / 2), y + (deep - out) / 2, spring * (j + 0.5) / m), (wide, deep + out, spring / m - 0.014), 0.020)
    return x, y - out - 0.05, spring + half + band * 0.6


def paving(p, name, seed, reach, half, middle, lost, size=((0.26, 0.52), (0.25, 0.34)), corner=0.010, gap=0.035):
    """Flat stones laid over a way from reach[0] to reach[1], `half` wide each
    side of `middle(y)`, in courses of `size` (across, along), a little uneven.
    `lost(x, y)` is how likely one is gone, x from the way's middle."""
    s = kit.Shape(name, seed)
    r = s.rnd
    y = reach[0]
    while y < reach[1]:
        deep = r.uniform(*size[1])
        x = -half + r.uniform(-0.45, 0.0)
        while x < half:
            wide = r.uniform(*size[0])
            cx, cy = float(middle(y)) + x + wide / 2, y + deep / 2
            k = p.ground.Lie([[cx]], [[cy]])
            if k.gap[0, 0] < 0.12 and r.random() > lost(x + wide / 2, y):
                z = p.on(cx, cy)[2]
                s.use(field_stone() if r.random() < 0.45 else stone(r.randrange(3)))
                s.box((cx, cy, z - 0.020 + r.uniform(-0.008, 0.008)), (wide - gap, deep - gap, 0.07), corner, (r.uniform(-0.010, 0.010), r.uniform(-0.010, 0.010), r.uniform(-0.03, 0.03)))
            x += wide
        y += deep
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def ivy(s, points):
    """A vine up a stone's face through these points, flat leaves along it,
    each its own way and hanging a little."""
    s.use(kit.hue("#6b5236", worn=0)).tube(points, 0.006, 5)
    greens = [kit.hue(c, worn=0, mottle=0.2) for c in ("#6f8f45", "#5c7f3c", "#86a04e")]
    for x, y, z in points:
        for _ in range(4):
            across, up = s.rnd.gauss(0, 0.030), s.rnd.gauss(0, 0.040)
            big = s.rnd.uniform(0.018, 0.030)
            s.use(s.rnd.choice(greens)).move((x + across, y - 0.008, z + up), (s.rnd.uniform(-0.5, 0.1), s.rnd.uniform(-0.7, 0.7), 0))
            s.slab([(0, -1.25 * big), (0.55 * big, -0.45 * big), (0.95 * big, 0.25 * big), (0.35 * big, 0.55 * big), (0, 0.42 * big), (-0.35 * big, 0.55 * big), (-0.95 * big, 0.25 * big), (-0.55 * big, -0.45 * big)], -0.004, 0.002)
    s.move()


def column(seed):
    """The trail map's whole column, this vine on its shade side."""
    s = kit.Shape("column", seed)
    props.pillar(s, 2.44)
    ivy(s, [(-0.10 + 0.05 * math.sin(i * 1.3), -0.205, 0.22 + i * 0.09) for i in range(9)])
    return s.mesh()


def broken_column(seed):
    """Its broken one, two of its pieces beside it."""
    s = kit.Shape("brokenColumn", seed)
    props.pillar(s, 1.60, broken=True)
    ivy(s, [(0.09 + 0.05 * math.sin(i * 1.7), -0.205, 0.2 + i * 0.08) for i in range(6)])
    s.use(stone()).ball((0.33, -0.18, 0.03), 0.085, (1.3, 1, 0.8), 2, 0.5)
    s.ball((-0.32, -0.12, 0.02), 0.055, (1.3, 1, 0.8), 2, 0.5)
    return s.mesh()


def fallen_drum(seed, end):
    """A drum of a column lying along x, sunk in the ground to its middle, one
    flute broken off at the `end` that is seen (1 its right, -1 its left)."""
    s = kit.Shape(f"fallen-drum{end}", seed)
    half, r, up = 0.27, 0.185, 0.085
    s.move((0, 0, up), (0, math.pi / 2, 0))
    props.shaft(s, -half, half, r, r * 0.97)
    turns = [i * math.tau / 56 for i in range(57)]
    for side in (-1, 1):  # its flat ends, fluted round the edge, a step darker than its side
        rows = []
        for size, z in ((0.955, 1.0), (0.90, 1.02), (0.02, 1.02)):
            flute = [size * r * (1 - (0.10 * abs(math.sin(t * 7)) ** 0.6 if size > 0.5 else 0)) for t in turns]
            rows.append([(k * math.cos(t), k * math.sin(t), side * half * z) for k, t in zip(flute, turns)])
        s.use(painted("drum-end", "#a98f6c", second="#8f785c", mottle=0.2, worn=0.2)).sheet(rows if side > 0 else rows[::-1], smooth=False)
    s.move()
    mesh = s.mesh()
    for v in mesh.vertices:
        off = math.atan2(-v.co.y, v.co.z - up) - 0.55  # round from its top, toward us
        near = max(0.0, 1 - abs(off) / 0.34)
        if near and v.co.x * end > half * 0.9 and math.hypot(v.co.y, v.co.z - up) > r * 0.8:
            v.co.x -= end * 0.075 * near ** 0.5
            v.co.y, v.co.z = v.co.y * (1 - 0.13 * near), up + (v.co.z - up) * (1 - 0.13 * near)
    return mesh
