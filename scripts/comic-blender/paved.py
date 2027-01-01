"""Cut stone laid on the ground: single stones with a worn edge, courses, and
rings round a middle. (The trail map's paving.py follows a road; a panel's
floor has none.)"""
import math

import numpy as np


def stone(s, corners, top=0.0, deep=0.07, edge=0.012):
    """One stone: its outline counter-clockwise from above, its rim worn off."""
    p = np.asarray(corners, float)
    mid = p.mean(0)
    to = mid - p
    inner = p + to * np.minimum(0.4, 1.35 * edge / np.maximum(np.hypot(*to.T), 1e-6))[:, None]
    n = len(p)
    v = [(*q, top - deep) for q in p] + [(*q, top - edge) for q in p] + [(*q, top) for q in inner]
    f = [tuple(range(2 * n, 3 * n))] + [(k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i) for k in (0, n) for i in range(n)]
    s.add(v, f)


def lengths(rnd, x0, x1, long, spread, whole=False):
    """Where each stone of a course begins and ends, about `long` each."""
    a = x0 if whole else x0 - long * rnd.random()
    while a < x1:
        b = a + long * rnd.uniform(*spread)
        if whole and x1 - b < long * 0.4:
            b = x1
        yield a, b
        a = b


def courses(s, x0, x1, y0, y1, count, long, materials, gap=0.018, uneven=0.006, whole=False, **how):
    """Straight courses from y0 to y1, each breaking its joints over the last.
    `whole`: they begin and end just at x0 and x1."""
    deep = (y1 - y0) / count
    for j in range(count):
        for a, b in lengths(s.rnd, x0, x1, long, (0.75, 1.3), whole):
            lo, hi, near, far = a + gap / 2, b - gap / 2, y0 + deep * j + gap / 2, y0 + deep * (j + 1) - gap / 2
            s.use(s.rnd.choice(materials))
            stone(s, [(lo, near), (hi, near), (hi, far), (lo, far)], s.rnd.uniform(-uneven, uneven), **how)


def ring(s, middle, r0, r1, count, material, keep=None, gap=0.018, uneven=0.005, start=0.0, bend=0.35, **how):
    """`count` stones round a middle, from r0 out to r1. `material(x, y)` is
    what the one there is cut from; `keep(x, y)` leaves out what nobody sees."""
    cx, cy = middle
    step = math.tau / count
    for i in range(count):
        a0, a1 = start + i * step, start + (i + 1) * step
        m, r = (a0 + a1) / 2, (r0 + r1) / 2
        x, y = cx + r * math.cos(m), cy + r * math.sin(m)
        if keep and not keep(x, y):
            continue
        parts = max(1, math.ceil(step * r / bend))
        arc = lambda q, ends: [(cx + q * math.cos(a), cy + q * math.sin(a)) for a in np.linspace(a0 + gap / 2 / q, a1 - gap / 2 / q, parts + 1)[::ends]]
        s.use(material(x, y))
        stone(s, arc(r1 - gap / 2, 1) + arc(max(r0 + gap / 2, 0.01), -1), s.rnd.uniform(-uneven, uneven), **how)
