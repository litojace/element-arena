"""Flat outlines, and the simple solids made from one."""
import math

import comickit  # noqa: F401
from kit import TAU


def rect(w, h, x=0.0, z=0.0):
    return [(x - w / 2, z - h / 2), (x + w / 2, z - h / 2), (x + w / 2, z + h / 2), (x - w / 2, z + h / 2)]


def disc(r, x=0.0, z=0.0, n=28, squash=1.0):
    return [(x + r * math.cos(i * TAU / n), z + r * squash * math.sin(i * TAU / n)) for i in range(n)]


def star(r, x=0.0, z=0.0, inner=0.46):
    return [(x + r * (inner if i % 2 else 1) * math.sin(i * TAU / 10), z + r * (inner if i % 2 else 1) * math.cos(i * TAU / 10)) for i in range(10)][::-1]


def heart(r, x=0.0, z=0.0, n=30):
    turn = [i * TAU / n for i in range(n)]
    return [(x + r * math.sin(a) ** 3, z + r * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 16) for a in turn][::-1]


def soft_rect(w, h, x, z, r):
    pts = []
    for cx, cz, a0 in ((x + w / 2 - r, z - h / 2 + r, -90), (x + w / 2 - r, z + h / 2 - r, 0), (x - w / 2 + r, z + h / 2 - r, 90), (x - w / 2 + r, z - h / 2 + r, 180)):
        pts += [(cx + r * math.cos(math.radians(a0 + k * 22.5)), cz + r * math.sin(math.radians(a0 + k * 22.5))) for k in range(5)]
    return pts


def round_the_hole(cx, cy, r, a, b, top, foot, n=24):
    """An upright plank or plate from a to b, whole or as what a round hole
    leaves of it: one outline or more, in rows that count down."""
    x0, x1 = max(a, cx - r), min(b, cx + r)
    if x0 >= x1:
        return [[(a, foot), (b, foot), (b, top), (a, top)]]
    xs = [x0 + (x1 - x0) * k / n for k in range(n + 1)]
    rise = [math.sqrt(max(0.0, r ** 2 - (x - cx) ** 2)) for x in xs]
    over, under = ([(x, cy + way * h) for x, h in zip(xs, rise)] for way in (-1, 1))
    if a < x0 and b > x1:  # the hole lies whole in it: a slit joins it to the plank's foot
        return [[(a, foot), (cx, foot)] + under[n // 2::-1] + over + under[:n // 2 - 1:-1] + [(cx, foot), (b, foot), (b, top), (a, top)]]
    if a < x0:
        return [[(b, foot)] + under[::-1] + over + [(b, top), (a, top), (a, foot)]]
    if b > x1:
        return [[(a, top)] + over + under[::-1] + [(a, foot), (b, foot), (b, top)]]
    return [over + [(b, top), (a, top)], [(a, foot), (b, foot)] + under[::-1]]


def turned(profile, n):
    """A profile of (radius, toward us) turned about the line to us."""
    v = [(q * math.cos(i * TAU / n), y, q * math.sin(i * TAU / n)) for q, y in profile for i in range(n)]
    f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(profile) - 1) for i in range(n)]
    return v, f


def side_panel(s, outline, x0, x1):
    """An outline of (y, z) given a width from x0 to x1."""
    q = len(outline)
    v = [(x0, y, z) for y, z in outline] + [(x1, y, z) for y, z in outline]
    f = [tuple(range(q)), tuple(range(2 * q - 1, q - 1, -1))] + [((i + 1) % q, i, q + i, q + (i + 1) % q) for i in range(q)]
    return s.add(v, f)


def frame(s, w, h, bar, deep, material):
    """Four mitred sides round w x h, seen from the front."""
    s.use(material)
    for side in (-1, 1):
        x0, x1 = side * (w / 2 - bar), side * w / 2
        s.slab([(x0, -h / 2 + bar), (x1, -h / 2), (x1, h / 2), (x0, h / 2 - bar)][::side], -deep, 0)
        z0, z1 = side * (h / 2 - bar), side * h / 2
        s.slab([(-w / 2 + bar, z0), (w / 2 - bar, z0), (w / 2, z1), (-w / 2, z1)][::side], -deep, 0)
