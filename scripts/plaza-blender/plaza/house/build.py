"""One of the Plaza's houses from the words of its key: its colors, its width,
one window or two. Its windows, lantern and door are where the game lights
them (the `meta` of its picture in the manifest)."""
import json
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UP, UNIT
from kinds import LITTLE, THING

from .. import palette as P
from . import growing, joinery, tiles
from .woodstore import woodstore

DEEP, FOOT = 0.92, 12 / UP          # front to back; the stone foot
EAVE, SIDE = 0.13, 0.12             # how far the roof reaches out
RISE, HIP = 0.52, 0.34              # the ridge over the wall, how far in it ends
PORCH = 0.20                        # how far the gable over the door stands out
CHIMNEY = 0.38, 2.27                # how far back, how high
BLOOMS = ("#ff7fa6", "#ffffff", "#ffd45c"), ("#ffffff", "#ffc2d8", "#c9a4ff")


def house(key, place):
    look = json.loads(key.split(":", 1)[1])
    s = kit.Shape("house", look["sd"])
    wide, tall = look["w"] / UNIT, look["hgt"] / UP
    spots = place["meta"]
    windows = [((x + w / 2) / UNIT, -(y + h / 2) / UP, w / UNIT, h / UP) for x, y, w, h in spots["win"]]
    way_in = 0.0 if len(windows) == 2 else (look["w"] * 0.12) / UNIT
    doorway = way_in, 0.40, 0, (look["doorH"] + 14) / UP
    _walls(s, wide, tall, look["wall"], [doorway] + [(x, w + 0.02, z - h / 2, z + h / 2) for x, z, w, h in windows])
    _foot(s, wide, way_in)
    for x, z, w, h in windows:
        joinery.window(s, x, z, w, h, "#fff3e2")
        for side in (-1, 1):
            joinery.shutter(s, x + side * (w / 2 + 0.088), z, 0.105, h + 0.05, look["shutters"])
        _box(s, x, z - h / 2 - 0.075, w + 0.08)
    joinery.door(s, way_in, 0.34, look["doorH"] / UP, FOOT, "#7f4e2e")
    joinery.lantern(s, spots["lamp"][0] / UNIT, -spots["lamp"][1] / UP + 0.01)
    skin = tiles.colors(look["roof"])
    _roof(s, wide, tall, skin)
    _gable(s, way_in if len(windows) == 2 else windows[0][0], tall, look, skin)
    _chimney(s, wide / 2 - HIP - 0.13, *CHIMNEY)
    woodstore(s, wide, skin)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    _green(wide, tall, windows, way_in, look["sd"])


def _walls(s, wide, tall, color, holes):
    """Boards lapped one over the other and cut round the `holes` (middle,
    width, from, to), with a post at each corner."""
    s.use(joinery.paint(color)).box((0, DEEP / 2 + 0.02, tall / 2), (wide, DEEP, tall), 0.004)
    n = round((tall - FOOT) / 0.135)
    each = (tall - FOOT) / n
    for i in range(n):
        z, ends = FOOT + (i + 0.5) * each, [-wide / 2 + 0.01, wide / 2 - 0.01]
        for x, w, low, high in holes:
            if low - each * 0.4 < z < high + each * 0.4:
                ends += [x - w / 2, x + w / 2]
        ends.sort()
        for a, b in zip(ends[::2], ends[1::2]):
            s.box(((a + b) / 2, 0.012, z), (b - a, 0.022, each * 1.06), 0.004, (-0.10, 0, 0))
    s.use(joinery.paint())
    for side in (-1, 1):
        s.box((side * (wide / 2 - 0.028), -0.004, (tall + FOOT) / 2), (0.066, 0.040, tall - FOOT), 0.008)


def _foot(s, wide, way_in):
    """Field stones in two courses, and the steps up to the door."""
    stones = [kit.hue(c, second=P.BANK[(i + 1) % 4], mottle=0.10, bump=0.25, worn=0.25, vary=0) for i, c in enumerate(P.BANK)]
    s.use(kit.hue("#8f887a", worn=0, vary=0)).box((0, 0.10, FOOT / 2), (wide + 0.04, 0.20, FOOT - 0.012), 0.01)
    for row in range(2):
        x = -wide / 2 - 0.035
        while x < wide / 2 + 0.02:
            w = min(s.rnd.uniform(0.10, 0.20), wide / 2 + 0.035 - x)
            s.use(stones[s.rnd.randrange(4)]).box((x + w / 2, -0.012 + s.rnd.uniform(-0.006, 0.006), FOOT * (0.25 + 0.5 * row)), (w - 0.010, 0.07, FOOT * 0.46), 0.020)
            x += w
    slab = kit.hue("#d9d2c2", second="#c4bca9", mottle=0.08, bump=0.15, worn=0.3, vary=0)
    s.use(slab).box((way_in, -0.055, FOOT * 0.70), (0.50, 0.16, FOOT * 0.56), 0.016)
    s.use(slab).box((way_in, -0.110, FOOT * 0.24), (0.60, 0.20, FOOT * 0.44), 0.016)


def _box(s, x, z, w):
    s.use(kit.timber("#b0703f", vary=0)).box((x, -0.075, z), (w, 0.10, 0.085), 0.010)


def _roof(s, wide, tall, skin):
    """Hipped: two long slopes and two short ones, caps along every edge."""
    x, y0, y1 = wide / 2 + SIDE, -EAVE, DEEP + EAVE
    mid, top = (y0 + y1) / 2, tall + RISE
    low = tall - EAVE * RISE / (DEEP / 2)
    run, rise = mid - y0, top - low
    long, high = 2 * x, math.hypot(run, rise)
    inset = HIP + SIDE
    s.use(joinery.paint())
    s.box((0, y0 + 0.02, low - 0.028), (long - 0.02, 0.032, 0.062), 0.008)   # the board the gutter hangs on
    s.use(kit.hue("#6f5a4a", worn=0, vary=0)).box((0, DEEP / 2, low - 0.008), (long - 0.04, y1 - y0 - 0.04, 0.02), 0.004)
    corner = {side: ((side * x, y0, low), (side * (x - inset), mid, top)) for side in (-1, 1)}
    under = [(-x, y0, low), (x, y0, low), (x, y1, low), (-x, y1, low), (-x + inset, mid, top), (x - inset, mid, top)]
    s.use(kit.hue("#4c3a34", worn=0, vary=0)).add([(a, b, c - 0.012) for a, b, c in under], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)])
    tiles.slope(s, (-x, y0, low), (1, 0, 0), (0, run / high, rise / high), long, high, skin, lambda u, v: inset * v / high - 0.02 < u < long - inset * v / high + 0.02)
    tiles.slope(s, (x, y1, low), (-1, 0, 0), (0, -run / high, rise / high), long, high, skin, lambda u, v: inset * v / high - 0.02 < u < long - inset * v / high + 0.02)
    span, slant = y1 - y0, math.hypot(inset, rise)
    end = lambda u, v: span / 2 * v / slant - 0.02 < u < span - span / 2 * v / slant + 0.02
    tiles.slope(s, (x, y0, low), (0, 1, 0), (-inset / slant, 0, rise / slant), span, slant, skin, end)
    tiles.slope(s, (-x, y1, low), (0, -1, 0), (inset / slant, 0, rise / slant), span, slant, skin, end)
    for side in (-1, 1):
        (a, b), up = corner[side], np.array([0, 0, 0.030])
        tiles.ridge(s, a + up, b + up, skin)
        tiles.ridge(s, (side * x, y1, low + 0.03), b + up, skin)
    tiles.ridge(s, (-x + inset, mid, top + 0.034), (x - inset, mid, top + 0.034), skin, 0.042)


def _gable(s, x, tall, look, skin, half=0.31, steep=0.92):
    """A gable over the door (or the window), with a round light in it."""
    z0, peak, face = tall - 0.03, tall - 0.03 + half * steep + 0.13, -PORCH
    s.use(joinery.paint(look["wall"])).slab([(x - half, z0), (x + half, z0), (x + half, z0 + 0.12), (x, peak), (x - half, z0 + 0.12)], face, DEEP / 2)
    glass = kit.hue("#7fa9cf", rough=0.25, mottle=0.1, grain=3, bump=0, worn=0, vary=0)
    ring = [(x + 0.075 * math.cos(a), face - 0.012, z0 + 0.185 + 0.075 * math.sin(a)) for a in np.linspace(0, math.tau, 25)]
    s.use(glass).slab([(p[0], p[2]) for p in ring[:-1]], face - 0.008, face)
    s.use(joinery.paint())
    s.tube(ring, 0.016, 8)
    s.tube([(x, face - 0.012, z0 + 0.11), (x, face - 0.012, z0 + 0.26)], 0.008, 6)
    s.tube([(x - 0.075, face - 0.012, z0 + 0.185), (x + 0.075, face - 0.012, z0 + 0.185)], 0.008, 6)
    s.box((x, face - 0.012, z0 + 0.02), (2 * half + 0.02, 0.03, 0.045), 0.008)
    for side in (-1, 1):   # what carries it: a bracket each side
        s.tube([(x + side * (half - 0.03), 0.0, z0 - 0.16), (x + side * (half - 0.03), face * 0.55, z0 - 0.10), (x + side * (half - 0.03), face * 0.92, z0)], 0.018, 6)
    out, front, back = half + 0.09, face - 0.09, DEEP / 2
    slant = math.hypot(1, steep)
    for side in (-1, 1):
        way = (-side / slant, 0, steep / slant)
        foot = (x + side * out, front if side > 0 else back, peak - out * steep)
        tiles.slope(s, foot, (0, side, 0), way, back - front, out * slant, skin)
        # The board that closes the gable's edge.
        a, b = (x + side * (out + 0.01), front - 0.058, peak - (out + 0.01) * steep), (x, front - 0.058, peak)
        mid = [(p + q) / 2 for p, q in zip(a, b)]
        s.use(joinery.paint()).box(mid, (math.dist(a, b) + 0.02, 0.026, 0.060), 0.008, (0, side * math.atan(steep), 0))
    tiles.ridge(s, (x, front, peak + 0.036), (x, back, peak + 0.036), skin)


def _chimney(s, x, back, top):
    bricks = [kit.hue(c, second="#9c5a42", mottle=0.10, bump=0.2, worn=0.2, vary=0) for c in ("#c9785a", "#bd6b4e", "#d48a6a")]
    s.use(kit.hue("#cdbfae", worn=0, vary=0)).box((x, back, top - 0.42), (0.185, 0.185, 0.80), 0.004)
    course = 0.052
    for j in range(15):
        z = top - 0.045 - j * course
        for i in range(-1, 3):
            u0, u1 = (max(-0.1, min(0.1, -0.1 + (i + k + 0.5 * (j % 2)) * 0.1)) for k in (0, 1))
            if u1 - u0 > 0.02:
                s.use(bricks[s.rnd.randrange(3)]).box((x + (u0 + u1) / 2, back, z), (u1 - u0 - 0.007, 0.20, course - 0.007), 0.004)
    s.use(kit.hue("#d9d0c0", mottle=0.08, bump=0.15, worn=0.25, vary=0)).box((x, back, top), (0.245, 0.235, 0.038), 0.010)
    for k in (-0.055, 0.055):
        s.use(kit.hue("#d98a62", mottle=0.08, worn=0.1, vary=0)).lathe([(0.044, 0.02), (0.036, 0.09), (0.046, 0.10), (0.034, 0.10), (0.030, 0.05)], 12, (x + k, back, top), close=False)


def _green(wide, tall, windows, way_in, sd):
    """Ivy on one corner, flowers in the boxes and along the foot."""
    side = -1 if sd % 4 == 1 or len(windows) == 1 else 1
    kit.stand(growing.ivy(side * (wide / 2 - 0.03), 0.02, tall - 0.12, 0.075, sd), (0, 0, 0), index=LITTLE)
    parts = []
    for i, (x, z, w, h) in enumerate(windows):
        parts += growing.posy((x, -0.075, z - h / 2 - 0.06), (w + 0.10, 0.11, 0.115), BLOOMS[sd % 2], 60 + sd * 3 + i)
    # Clumps of uneven size along the wall, clear of the steps.
    r = np.random.default_rng(sd)
    x = -wide / 2 + 0.06
    while x < wide / 2 - 0.05:
        w = r.uniform(0.20, 0.30)
        if abs(x + w / 2 - way_in) > 0.30 + w / 2:
            parts += growing.posy((x + w / 2, -0.10, 0), (w * 1.15, 0.12, r.uniform(0.13, 0.22)), BLOOMS[(sd + len(parts)) % 2], int(r.integers(9999)))
        x += w * 0.85
    for m, at, scale in parts:
        kit.stand(m, at, scale, index=LITTLE)
