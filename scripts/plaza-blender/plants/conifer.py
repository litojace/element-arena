"""A pine: boughs in skirts, one over the other, that reach out and hang a
little; pale at their tips, dark where one skirt lies in another's shade. A
unit tall, its foot at the origin."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np

from .foliage import Leaf, mesh, sprays

NEEDLES = Leaf((0.020, 0.030), 20, 0.056, lean=0.66, slim=0.28, droop=0.22, flat=0.80)
SKIRTS, FOOT, TIP = 5, 0.23, 0.90   # how many, the lowest and the highest
CLOSER = 0.72                     # under 1: the skirts sit closer toward the top
FALL = 0.095                      # how far a bough's tip hangs under where it grows


def _boughs(r, u, wide):
    """One skirt's sprays: where, which way, how light. `u` is 0 at the foot."""
    reach = wide * ((1 - u) ** 0.82 * 0.93 + 0.07)
    z = FOOT + (TIP - FOOT) * u ** CLOSER
    fall = FALL * (1 - 0.45 * u)
    many = max(10, round(31 * (reach / wide) ** 0.8))
    turn = r.uniform(0, math.tau)
    for j in range(many):
        a = turn + (j + r.uniform(-0.25, 0.25)) * math.tau / many
        long = reach * r.uniform(0.84, 1.08)
        out, side = np.array([math.cos(a), math.sin(a), 0]), np.array([-math.sin(a), math.cos(a), 0])
        steps = max(3, round(long / 0.038))
        for k in range(steps):
            t = (k + 0.6) / steps
            for across in (-1, 0, 1):
                if across and t > 0.82:
                    continue   # a bough comes to a point
                spread = across * long * 0.17 * (1.05 - t)
                at = out * long * t + side * spread + (0, 0, z + fall * (0.9 - 1.9 * t ** 1.5) + r.normal(0, 0.004))
                way = out + side * across * 0.75 + (0, 0, -0.45 * t)
                yield at, way, 0.92 * t ** 2.4 + r.normal(0, 0.05)


def pine(seed, wide, greens):
    """Its trunk and its needles; `wide` is half its width."""
    r = np.random.default_rng(seed)
    rows = [row for i in range(SKIRTS) for row in _boughs(r, i / (SKIRTS - 1), wide)]
    rows += [((0, 0, z), (r.normal(0, 0.5), r.normal(0, 0.5), 1.4), 0.75) for z in np.linspace(TIP - 0.05, 0.985, 8)]
    tips, ways, tones = (np.array([row[i] for row in rows], float) for i in range(3))
    outs = tips * (1, 1, 0) / np.maximum(np.hypot(tips[:, 0], tips[:, 1]), 0.02)[:, None] * 0.55 + (0, 0, 0.85)
    outs /= np.linalg.norm(outs, axis=1, keepdims=True)
    leaves = mesh("needles", *sprays(r, tips, ways, outs, np.clip(tones, 0, 1), NEEDLES), greens)
    s = kit.Shape("pine", seed).use(kit.timber("#8a6248", "#523a2c", vary=0))
    s.tube([(0, 0, 0), (0, 0, 0.03), (0, 0, 0.3), (0, 0, 0.96)], [0.052, 0.038, 0.030, 0.005], 10)
    for a in np.arange(5) * math.tau / 5 + 0.3:
        s.tube([(0, 0, 0.035), (0.036 * math.cos(a), 0.036 * math.sin(a), 0.010), (0.062 * math.cos(a), 0.062 * math.sin(a), -0.012)], [0.018, 0.012, 0.005], 7)
    return s.mesh(), leaves
