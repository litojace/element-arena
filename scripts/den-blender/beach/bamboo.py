"""A bamboo pole between two points, joint by joint, and the rope that lashes
two of them."""
import math

import comickit  # noqa: F401
from kit import TAU
from mathutils import Vector


def pole(s, a, b, r, culm, tones, joint, first=0.5):
    """From `a` to `b`: culms about `culm` long of `tones` in turn, a ring at
    each joint; the first joint `first` of a culm along."""
    a, b = Vector(a), Vector(b)
    way, long = (b - a).normalized(), (b - a).length
    cuts, at = [0.0], culm * max(first, 0.05)
    while at < long - culm * 0.15:
        cuts.append(at)
        at += culm * s.rnd.uniform(0.82, 1.18)
    cuts.append(long)
    for i, (p, q) in enumerate(zip(cuts, cuts[1:])):
        s.use(tones[s.rnd.randrange(len(tones))])
        lip = min(r * 0.9, (q - p) * 0.2)
        s.tube([a + way * t for t in (p, p + lip * 0.5, p + lip, (p + q) / 2, q - lip, q - lip * 0.5, q)], [r * k for k in (1.05, 1.02, 0.97, 0.955, 0.97, 1.02, 1.05)], 14)
        if i:
            s.use(joint).tube([a + way * (p + r * k) for k in (-0.10, 0, 0.10)], [r * 1.04, r * 1.075, r * 1.04], 14)


def lashing(s, at, way, r, turns=5, thick=0.16):
    """Rope wound round a pole at `at` that runs along `way`."""
    way = Vector(way).normalized()
    side = way.cross(Vector((0, 0, 1)) if abs(way.z) < 0.9 else Vector((1, 0, 0))).normalized()
    up = side.cross(way)
    t = r * thick
    for k in range(turns):
        mid = Vector(at) + way * ((k - (turns - 1) / 2) * t * 1.9)
        slant = s.rnd.uniform(-0.25, 0.25) * t
        s.tube([mid + (side * math.cos(i * TAU / 20) + up * math.sin(i * TAU / 20)) * (r + t * 0.6) + way * slant * math.cos(i * TAU / 20) for i in range(21)], t, 7)
