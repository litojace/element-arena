"""The meadow's cut edge: turf hanging over dark peat and clay, with roots and
stones in it, going down into the lake; and the higher bank behind the court."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from rock import sheet

from game_view import place

from . import blades
from . import palette as P
from .land import BACK, CORNER, DEEP, EDGE, INSET, LAKE, VERGE, WIDE, F, noise, wander

FINE = 2.0  # px from point to point along an edge


def _evenly(points):
    p = np.array(points, float)
    long = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    s = np.arange(0, long[-1], FINE)
    p = np.stack([np.interp(s, long, p[:, i]) for i in (0, 1)], -1)
    way = np.gradient(p, axis=0)
    out = np.stack([-way[:, 1], way[:, 0]], -1)
    return p, out / np.hypot(*out.T)[:, None], s


def shore_line():
    """Down the meadow's west side, along its front and up its east side (px),
    with the way out over the water."""
    left, right, low, r = -EDGE, WIDE + EDGE, DEEP + EDGE, CORNER
    turn = lambda cx, cy, a0, a1: [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in np.linspace(a0, a1, 24)]
    corners = turn(left + r, low - r, math.pi, math.pi / 2) + turn(right - r, low - r, math.pi / 2, 0)
    p, out, s = _evenly([(left, BACK - 30), *corners, (right, BACK - 30)])
    # The shore wanders as the land does (land.outside).
    return p - out * wander(p[:, 0], p[:, 1])[:, None].astype(float), out, s


def face(name, p, out, s, top, foot, lip=7.0, seed=1):
    """One cut bank from `top` down to `foot` (drawn px up; numbers or one for
    each point of the line)."""
    top, foot = np.broadcast_to(top, s.shape).astype(float), np.broadcast_to(foot, s.shape).astype(float)
    tall = top - foot
    rows = max(14, int(tall.max() / 1.5))
    v = np.linspace(0, 1, rows)[:, None]                      # 0 at the lip, 1 in the water
    down = v * tall[None]                                     # px below the turf
    n = lambda wide, high, k, o=3: noise(np.broadcast_to(s[None], (rows, len(s))) + seed * 911, down / high * wide * 0.65, wide, 100 + k, o)
    lump, small = n(80, 60, 1), n(17, 12, 2)
    # Turf hangs over like a mat, in tongues of its own; under it the peat is hollowed out.
    tongue = lip * (0.55 + 1.3 * noise(s, np.zeros_like(s) + seed * 77, 26, 103, 3)) + 0.5
    mat = smooth(tongue + 1.2, tongue - 0.8, down)
    reach = 3.2 * mat * np.sin(np.clip(down / np.maximum(tongue, 1) * 0.5 + 0.16, 0, 1) * math.pi)
    hollow = -5.0 * (1 - mat) * np.exp(-((down - tongue - 3) / (0.22 * tall.max() + 3)) ** 2)
    spread = 7.0 * smooth(0.55, 1.0, v)
    d = reach + hollow + spread + (lump - 0.5) * 12 * smooth(0, 0.2, v) + (small - 0.5) * 4.0 * (1 - mat)
    x, y = p[None, :, 0] + out[None, :, 0] * d, p[None, :, 1] + out[None, :, 1] * d
    # Peat over a clay band over dark mud.
    level = down / np.maximum(tall[None], 1) + (n(120, 40, 4) - 0.5) * 0.30
    earth = mix(rgb(P.EARTH), rgb(P.PEAT), smooth(0.0, 0.30, level))
    clay = mix(rgb(P.CLAY), rgb(P.CLAY_LIT), smooth(0.45, 0.65, small))
    earth = mix(earth, clay, smooth(0.36, 0.42, level) * smooth(0.66, 0.58, level) * 0.9)
    earth = earth * (0.80 + 0.40 * small)[..., None]
    wet = smooth(LAKE + 7, LAKE + 1, top[None] - down)
    earth = mix(earth, rgb(P.PEAT) * 0.8, wet * 0.75)
    moss = smooth(0.56, 0.76, n(30, 9, 5) + 0.25 * (small - 0.5)) * (1 - wet)
    earth = mix(earth, rgb(P.MOSS), moss * 0.55)
    turf = mix(rgb(P.LUSH), rgb(P.TURF_LIT), smooth(tongue, 0, down) * (0.45 + 0.55 * noise(s, np.zeros_like(s), 30, 106, 2)))
    colour = mix(earth, turf * (0.86 + 0.28 * small)[..., None], mat)
    a, b, c = place(x, y, top[None] - down + 0.6)
    # The mat's own back slips under the meadow, so no gap shows between the two.
    for back, sunk in ((INSET - 3, 0.0), (INSET + 8, 2.5)):
        behind = place(p[:, 0] - out[:, 0] * back, p[:, 1] - out[:, 1] * back, top + 0.6 - sunk)
        a, b, c = (np.concatenate([np.asarray(q)[None], w]) for q, w in zip(behind, (a, b, c)))
    sheet(name, a, b, c, np.concatenate([colour[:1], colour[:1], colour]), index=THING)
    overhang(name, p, out, top, tongue, seed)


def overhang(name, p, out, top, tongue, seed):
    """Grass that hangs over the lip, long where the mat is, and stands along it."""
    r = np.random.default_rng(seed + 40)
    n = len(p) * 9
    i = r.integers(0, len(p), n)
    clump = noise(i * FINE, np.zeros(n) + seed * 55, 30, 108, 2)
    # Long in clumps, and short between them: never bare.
    full = smooth(0.34, 0.54, clump + 0.12 * (r.random(n) - 0.5))
    o, long = out[i], (3.0 + 0.9 * tongue[i]) * (0.42 + 0.58 * full) * r.uniform(0.6, 1.25, n)
    root = np.stack(place(p[i, 0] + o[:, 0] * r.uniform(-7, 2, n), p[i, 1] + o[:, 1] * r.uniform(-7, 2, n), top[i] + 0.5), -1)
    tip = np.stack(place(o[:, 0] * long * 0.75 + r.normal(0, 2.4, n), o[:, 1] * long * 0.5, -long * r.uniform(0.1, 1.0, n)), -1)
    # And what stands up along it, so the mat never shows bare.
    m = len(p) * 7
    j = r.integers(0, len(p), m)
    back = r.uniform(-17, 0, m)
    blades.grass(name + "-lip", p[j, 0] + out[j, 0] * back, p[j, 1] + out[j, 1] * back, top[j] + 0.6, 6.5 * r.uniform(0.6, 1.3, m), P.GRASS, seed + 41, 0.95, 2.4, (0.95, 1.06, 1.14, 1.25))
    blades.strips(name + "-overhang", root, tip, np.full(n, 0.026), blades.some(P.GRASS, n, r), 0.30, (0.92, 1.05, 1.08, 1.0))


def roots_and_stones(name, p, out, s, top, foot, every, seed):
    """Roots that come out of the peat and go back in or down to the water, and stones it let go."""
    r = np.random.default_rng(seed)
    top, foot = np.broadcast_to(top, s.shape), np.broadcast_to(foot, s.shape)
    wood = kit.Shape(name + "-roots", seed).use(kit.hue(P.ROOT, second=P.ROOT_DARK, wood=True, worn=0.3))
    rock = kit.Shape(name + "-stones", seed + 1)
    tones = [kit.hue(c, second=P.STONE_DARK, grain=14, bump=0.4, worn=0.35, moss=P.MOSS, mossy=0.3) for c in (P.STONE, P.STONE_LIT, P.STONE_WARM)]
    at = lambda i, d, up: tuple(float(v) for v in place(p[i, 0] + out[i, 0] * d, p[i, 1] + out[i, 1] * d, up))
    for _ in range(int(s[-1] / every / 2.4)):
        i = int(r.integers(8, len(s) - 30))
        hi, lo = float(top[i]), float(foot[i])
        run = int(r.integers(5, 13)) * int(r.choice((-1, 1)))
        j, k = np.clip(i + run // 2, 0, len(s) - 1), np.clip(i + run, 0, len(s) - 1)
        thick, dip = float(r.uniform(0.022, 0.050)), float(r.uniform(0.3, 0.62))
        # It leaves the peat, sags along the face and feels its way down.
        way = [at(i, -4, hi - 7), at(i + (j - i) // 3, 3.0, hi - 10), at(j, 6.0, hi - dip * (hi - lo)), at((j + k) // 2, 7.5, hi - (dip + 0.12) * (hi - lo)), at(k, 9, lo + 2), at(k, 8, lo - 7)]
        wood.tube(way, [thick, thick, thick * 0.85, thick * 0.65, thick * 0.4, thick * 0.2], 8)
        if thick > 0.035:
            fork = int(np.clip(j - run, 0, len(s) - 1))
            wood.tube([way[2], at((j + fork) // 2, 7.5, hi - (dip + 0.2) * (hi - lo)), at(fork, 9, lo - 3)], [thick * 0.6, thick * 0.45, thick * 0.15], 7)
    for _ in range(int(s[-1] / every * 2.2)):
        i, q = int(r.integers(4, len(s) - 4)), 2.5 + 8.5 * float(r.random()) ** 2.2
        x, y, z = at(i, float(r.uniform(6, 15)), float(foot[i]) + 5)
        rock.use(tones[int(r.integers(3))]).ball((x, y, z), q / 100, (1.25, 1, 0.75), 3 if q > 5 else 2, 0.3)
    kit.stand(wood.mesh(), (0, 0, 0), index=THING)
    kit.stand(rock.mesh(), (0, 0, 0), index=THING)


def banks():
    p, out, s = shore_line()
    face("shore", p, out, s, 0.0, LAKE - 5, 6.0, seed=1)
    roots_and_stones("shore", p, out, s, 0.0, LAKE, 46, 5)
    line = [(x, BACK + 4 * math.sin(x / 83) + 3 * math.sin(x / 31 + 1)) for x in range(-840, 2450, 12)]
    p, out, s = _evenly(line)
    # Beside the court the bank goes on, down into the lake.
    foot = np.where((p[:, 0] > -EDGE) & (p[:, 0] < WIDE + EDGE), -3.0, LAKE - 5.0)
    top = VERGE + 4 * (noise(s, np.zeros_like(s), 190, 107, 2) - 0.5) * 2
    face("back", p, out, s, top, foot, 11.0, seed=2)
    roots_and_stones("back", p, out, s, top, foot, 62, 6)
