"""The flower arches: over the south gate on posts of oiled wood, over the
Photo Spot on white ones. A hoop of leaves with flowers in clusters along it,
and a vine up each post."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import DOWN, UNIT, UP, place
from kinds import LITTLE, THING
from plants import foliage
from plants.grove import blossom

from . import palette as P
from .boxes import box

LEAF = foliage.Leaf((0.046, 0.068), 7, 0.10, lean=0.9, slim=0.58, droop=0.15, flat=0.35)
THICK = 9.5      # px, the hoop's half width
CLUSTERS = 14    # of three flowers each
CHEER = 0.34     # how much of a petal shows in the shade too


def posts(s, span, rise, white):
    wood = kit.hue("#f8f3e8" if white else P.WOOD, second="#ded5c2" if white else P.WOOD_DARK, wood=True, mottle=0.08, bump=0.16, worn=0, vary=0, glow=0.20 if white else 0.10)
    trim = kit.hue("#e8dfcd" if white else P.WOOD_DARK, second="#cfc4ae" if white else "#5b3b24", wood=True, mottle=0.06, bump=0.1, worn=0, vary=0, glow=0.20 if white else 0.06)
    for x in (-span, span):
        box(s.use(wood), (x - 7.5, x + 7.5), (-14, -1), (0, rise), 1.6)
        box(s.use(trim), (x - 10, x + 10), (-16.5, 1.5), (0, 7), 1.4)
        box(s.use(trim), (x - 10.5, x + 10.5), (-17, 2), (rise - 2, rise + 5), 1.4)


def vine(s, r, span, rise):
    """Up each post, twice round its front."""
    at, out, tone = [], [], []
    stem = kit.hue("#4c8a3c", worn=0, vary=0)
    for x in (-span, span):
        u = np.linspace(0, rise, 60)
        way = lambda up: (x + 6.6 * np.sin(up * 0.105 + (x > 0) * 1.7), 0.6 + 1.2 * np.cos(up * 0.105), up)
        s.use(stem).tube([tuple(float(v) for v in place(*way(k))) for k in u], 0.012, 6)
        spots = np.stack(way(np.arange(6, rise - 4, 4.4)), -1)
        at.append(spots + r.normal(0, 1, spots.shape) * (3.2, 0.4, 1))
        out.append(np.stack([np.sign(r.normal(0, 1, len(spots))) * 0.5, np.full(len(spots), -0.9), r.uniform(0, 0.5, len(spots))], -1))
        tone.append(r.uniform(0.42, 0.80, len(spots)))
    return at, out, tone


def hoop(r, span, rise):
    """Where its sprigs grow: all over a ring of leaves, its upper outside in
    the light and its inside in the shade."""
    n = 900
    a, b = r.uniform(-0.06, math.pi + 0.06, n), r.uniform(0, math.tau, n)
    swell = THICK * (1 + 0.14 * np.sin(a * 9) + 0.10 * np.sin(a * 17 + 1))
    out = np.stack([np.cos(a) * np.cos(b), np.sin(b), np.sin(a) * np.cos(b)], -1)
    at = np.stack([np.cos(a) * (span + swell * np.cos(b)), -8 - swell * np.sin(b) * DOWN / UNIT, rise + np.sin(a) * (span + swell * np.cos(b))], -1)
    return at, out, np.clip(0.48 + 0.34 * out[:, 2] - 0.10 * out[:, 0] - 0.05 * out[:, 1], 0.05, 0.95)


def arch(key):
    """`flower-arch:<half span>:<rise>:<white or not>`, its middle at the anchor."""
    _, span, rise, white = key.split(":")
    span, rise, r = int(span), int(rise), np.random.default_rng(77)
    s = kit.Shape("arch", 6)
    posts(s, span, rise, white == "true")
    at, out, tone = vine(s, r, span, rise)
    turn = np.linspace(-0.04, math.pi + 0.04, 60)
    s.use(kit.hue("#2f6b3a", mottle=0.1, worn=0, vary=0)).tube([tuple(float(v) for v in place(math.cos(a) * span, -8, rise + math.sin(a) * span)) for a in turn], (THICK - 2) / UNIT, 14)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    more = hoop(r, span, rise)
    at, out, tone = (np.concatenate(v + [m]) for v, m in zip((at, out, tone), more))
    tips = np.stack(place(*at.T), -1)
    kit.stand(foliage.mesh("arch leaves", *foliage.sprays(r, tips, out, out, tone, LEAF), P.GREENS["green"]), (0, 0, 0), index=LITTLE)
    bloom = kit.Shape("arch flowers", 7)
    for c in range(CLUSTERS):
        for k in range(3):
            a = math.pi * (1 - (c + 0.5 + (k - 1) * 0.34) / CLUSTERS)
            out_by = span + (0, 6.5, -5.5)[(k + c) % 3] + r.uniform(-1, 1)
            spot = [float(v) for v in place(math.cos(a) * out_by, -8 + THICK * 0.72, rise + math.sin(a) * out_by)]
            blossom(bloom, spot, (math.cos(a) * 0.3, -1, math.sin(a) * 0.3), P.ARCH_FLOWERS[c % len(P.ARCH_FLOWERS)], 0.062, CHEER, UNIT / UP)
    kit.stand(bloom.mesh(), (0, 0, 0), index=LITTLE)
