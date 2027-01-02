"""The hall under the Coliseum: its oldest arches standing free, the gallery
behind them in blue haze, the old stair up to the night, the slabs overhead
and the foot of the Spire."""
import math

import numpy as np

import kit
import lamps
from kinds import GROUND, THING
from kit import Shape, hue

from . import palette as P
from .court import slate
from .cut import high
from .earth import stone
from .land import GATE
from .wood import rootlets

WALL_Y, GALLERY_Y, END_Y = 5.6, 8.8, 11.5
SPIRE_X, SPIRE_Y = 30.15, 5.2
STEPS, RISE, GOING = 9, 0.105, 0.22


def block(n=0):
    return hue((P.SLATE, P.SLATE_LIT, P.SLATE_DARK)[n % 3], second=(P.SLATE_DARK, P.SLATE, P.JOINT)[n % 3], moss=P.MOSS, mossy=0.35, mottle=0.18, grain=14, bump=0.55, worn=0.42, vary=0)


def stone_arch(name, half, spring, pier=0.40, deep=0.46, course=0.30, missing=(), broken=None, seed=1, made=block, loose=1.0):
    """A free arch of dressed blocks, `made` of slate unless told otherwise,
    each a little off its place unless `loose` is 0. `missing` voussoirs have fallen out;
    from `broken` (a height) up, the right pier is gone."""
    s = Shape(name, seed)
    r = s.rnd
    off = lambda a, b: r.uniform(a, b) * loose
    n = max(3, round(spring / course))
    h = spring / n
    for side in (-1, 1):
        for i in range(n):
            if side > 0 and broken and (i + 1) * h > broken:
                continue
            wide = pier + (0.07 if i % 2 else 0)
            x = side * (half + wide / 2)
            s.use(made(r.randrange(3))).box((x + off(-0.012, 0.012), off(-0.02, 0.02), (i + 0.5) * h), (wide - 0.016, deep, h - 0.016), 0.026, (0, off(-0.008, 0.008), off(-0.02, 0.02)))
        if not (side > 0 and broken):
            s.use(made(1)).box((side * (half + pier / 2), 0, spring + 0.035), (pier + 0.12, deep + 0.08, 0.075), 0.016)
    many, r0, r1 = 11, half, half + pier * 1.02
    for i in range(many):
        if i in missing:
            continue
        a0, a1 = math.pi * i / many + 0.012, math.pi * (i + 1) / many - 0.012
        out = r1 + (0.05 if i == many // 2 else off(-0.015, 0.02))
        z = spring + 0.07
        ring = [(q * math.cos(a), z + q * math.sin(a)) for q, a in ((r0, a0), (out, a0), (out, (a0 + a1) / 2), (out, a1), (r0, a1), (r0 - 0.002, (a0 + a1) / 2))]
        grow = 0.04 if i == many // 2 else off(-0.015, 0.015)
        s.use(made(r.randrange(3))).slab(ring[::-1], -deep / 2 - grow, deep / 2)
    return s


def fallen(s, spots):
    for x, y, q in spots:
        s.use(block(s.rnd.randrange(3))).box((x, y, q * 0.32), (q * 1.25, q, q * 0.8), 0.03, (s.rnd.uniform(-0.25, 0.25), s.rnd.uniform(-0.2, 0.2), s.rnd.uniform(0, 3)))


def arches(ground):
    for x, k, missing, broken, rubble, seed in ((22.72, 1.0, (), None, (), 1), (26.42, 0.86, (3,), None, ((0.62, -0.45, 0.24),), 2), (38.95, 0.98, (0, 1, 2, 3, 4, 5, 6), 0.95, ((0.85, -0.50, 0.30), (1.32, -0.35, 0.24), (0.45, -0.75, 0.20), (1.05, -0.95, 0.15)), 3)):
        s = stone_arch("arch", 0.88, 1.28, missing=missing, broken=broken, seed=seed)
        fallen(s, rubble)
        kit.stand(s.mesh(), (x, WALL_Y, float(ground(x, WALL_Y)) - 0.05), k, 0, THING)


def gallery():
    """The round gallery behind, bay after bay, and the blue light at its end."""
    wall = hue("#5a68a8", second="#48548e", blocks=(0.42, 0.24, "#333d70", 0), mottle=0.14, grain=10, worn=0, vary=0.03)
    s = Shape("gallery")
    wide, half, spring, top = 1.52, 0.50, 1.02, 5.6
    s.use(wall)
    arc = [(half * math.cos(a), spring + half * math.sin(a)) for a in np.linspace(0, math.pi, 15)]
    outline = [(-wide / 2, -0.4), (-half, -0.4)] + arc[::-1] + [(half, -0.4), (wide / 2, -0.4)]
    # the wall over an opening, in two halves so no face has a hole
    for side in (-1, 1):
        part = [(0, top), (side * wide / 2, top), (side * wide / 2, -0.4), (side * half, -0.4)] + [(side * abs(x), z) for x, z in (arc[:8] if side > 0 else arc[:8])]
        s.slab(part if side < 0 else part[::-1], 0, 0.40)
    s.use(hue("#6a78b8", mottle=0.1, worn=0)).box((0, -0.04, spring + half + 0.42), (wide, 0.12, 0.09), 0.01)
    for sx in (-1, 1):
        s.box((sx * wide / 2, -0.05, spring / 2 - 0.1), (0.20, 0.14, spring + 0.6), 0.02)
    me = s.mesh()
    x = 18.6
    while x < 45:
        kit.stand(me, (x, GALLERY_Y, 0), index=THING)
        x += wide
    glow = Shape("gallery-light")
    glow.use(hue(P.NIGHT_LOW, second="#3f55c4", glow=0.44, grain=2, mottle=0.2, worn=0, bump=0, vary=0)).sheet([[(18, END_Y, z), (45.5, END_Y, z)] for z in (-2, 5.5)])
    kit.stand(glow.mesh(), (0, 0, 0), index=GROUND)
    for x in range(20, 44, 3):
        lamps.light((x, 7.9, 1.1), 26, "#6f8bff", 0.5)


def roof(seed=841):
    """The Coliseum's floor from underneath: broken slabs, thin roots."""
    s = Shape("slabs", seed)
    x, y = 19.6, 2.3
    r = s.rnd
    while x < 45:
        w = r.uniform(0.8, 1.5)
        low = float(high(36 + r.uniform(-20, 22), y))
        s.use(block(r.randrange(3))).box((x + w / 2, y + 0.5, low + 0.5), (w - 0.05, 1.0, 1.0), 0.03, (0, r.uniform(-0.09, 0.09), 0))
        x += w
    kit.stand(s.mesh(), (0, 0, 0), index=THING).visible_shadow = False
    g = np.random.default_rng(seed)
    rootlets("hall-rootlets", [(float(v), y + 0.05, float(high(40, y))) for v in g.uniform(19.6, 44, 60)], seed + 1, (0.15, 0.7))


def stair(open_, ground):
    """The gate, the steps behind it and the night at their top; before, the
    earth that has come down in it."""
    z0 = float(ground(GATE, WALL_Y - 0.4)) - 0.02
    s = stone_arch("gate", 1.02, 1.34, pier=0.44, deep=0.60, seed=5)
    kit.stand(s.mesh(), (GATE, WALL_Y, z0), index=THING)
    t = Shape("stair", 6)
    for i in range(STEPS):
        y0, z = 0.24 + i * GOING, (i + 1) * RISE
        joints = (-1.0, (-0.42, 0.18, -0.1)[i % 3], 1.0) if i % 2 else (-1.0, -0.35, 0.40, 1.0)
        for k, (a, b) in enumerate(zip(joints, joints[1:])):
            t.use(slate((i + k) % 3)).box(((a + b) / 2, y0 + GOING / 2 + 0.02, z - 0.16), (b - a - 0.004, GOING + 0.05, 0.32), 0.014)
    side = hue(P.SLATE_DARK, second=P.JOINT, blocks=(0.40, 0.22, P.JOINT, 0), mottle=0.16, grain=12, worn=0.2)
    for sx in (-1, 1):
        t.use(side).box((sx * 1.10, 1.3, 0.35), (0.2, 2.2, 2.0), 0.01)
    kit.stand(t.mesh(), (GATE, WALL_Y, z0), index=THING)
    night_above(z0, open_)
    if not open_:
        heap(z0)


def night_above(z0, open_):
    """The sky at the stair's head: the bands have met there, or stars."""
    y = WALL_Y + 0.24 + STEPS * GOING + 0.12
    s = Shape("night-above")
    s.use(hue("#8ea8f6", second="#4c62c8", glow=0.62, grain=2.5, mottle=0.12, worn=0, bump=0, vary=0)).sheet([[(-0.98, 0, z), (0.98, 0, z)] for z in (0.2, 1.5)])
    if open_:
        for i, c in enumerate(P.NOTES):
            x = (i - 3) * 0.20
            s.use(hue(c, glow=0.75, mottle=0.1, worn=0, vary=0)).sheet([[(x - 0.06, -0.02, 0.9), (x + 0.06, -0.02, 0.9)], [(x * 0.72 - 0.06, -0.02, 1.25), (x * 0.72 + 0.06, -0.02, 1.25)], [(x * 0.4 - 0.05, -0.02, 1.6), (x * 0.4 + 0.05, -0.02, 1.6)]])
    kit.stand(s.mesh(), (GATE, y, z0), index=GROUND)
    lamps.light((GATE, y - 0.45, z0 + 1.6), 34 if open_ else 18, "#9db4ff", 0.4)
    if open_:
        lamps.light((GATE, WALL_Y - 0.5, z0 + 1.2), 20, "#9db4ff", 0.4)


def heap(z0):
    """Earth, stones and roots that fill the gate."""
    s = Shape("landslip", 8)
    r = s.rnd
    earth = [hue(c, second=P.EARTH_DARK, mottle=0.24, grain=14, bump=0.9, worn=0.05, vary=0) for c in (P.EARTH, P.EARTH_LIT)]
    for i in range(90):
        u = r.random()
        x, y = r.uniform(-1.0, 1.0) * (1.25 - 0.3 * u), -0.55 + 2.0 * u
        s.use(earth[i % 2]).ball((x, y, 0.02 + 1.05 * u * (1.15 - 0.25 * abs(x))), r.uniform(0.18, 0.36), (1.3, 1, 0.75), 2, 0.4)
    for _ in range(26):
        u = r.random() ** 1.3
        x, y = r.uniform(-1.1, 1.1), -0.80 + 1.9 * u
        s.use(stone(r.randrange(2))).ball((x, y, 0.10 + 1.12 * u), r.uniform(0.05, 0.15), (1.3, 1, 0.8), 2, 0.45)
    fallen(s, ((-0.85, -1.05, 0.26), (0.95, -0.95, 0.32), (0.55, -1.25, 0.18)))
    kit.stand(s.mesh(), (GATE, WALL_Y, z0), index=THING)


def spire(awake):
    """The Spire's blunt foot, come down through the roof: eight sides of blue
    stone, courses and a gold band with lit windows."""
    s = Shape("spire")
    r = lambda z: 0.52 + 0.30 * z ** 0.92
    face_ = hue(P.SPIRE, second=P.SPIRE_LIT, blocks=(0.40, 0.30, P.SPIRE_DARK, 1.0), mottle=0.12, grain=10, bump=0.4, worn=0.4, vary=0)
    trim = hue(P.SPIRE_LIT, second=P.SPIRE, mottle=0.1, worn=0.4, vary=0)
    gold = hue(P.GOLD, second="#fff0a8", rough=0.35, metal=0.4, mottle=0.1, worn=0.3, vary=0)
    s.use(trim).lathe([(0.30, 0.0), (0.46, 0.06), (0.54, 0.16)], 8, smooth=False)
    s.use(face_).lathe([(0.52, 0.14)] + [(r(z), z) for z in np.linspace(0.2, 1.05, 4)], 8, smooth=False, close=False)
    s.use(gold).lathe([(r(1.05) + 0.02, 1.03), (r(1.05) + 0.06, 1.08), (r(1.36) + 0.06, 1.33), (r(1.36) + 0.02, 1.38)], 8, smooth=False, close=False)
    s.use(face_).lathe([(r(z), z) for z in np.linspace(1.37, 4.6, 9)], 8, smooth=False)
    lit = hue("#c8f7c0" if awake else "#a9c2ff", glow=0.95, mottle=0.05, worn=0, vary=0)
    for i in range(8):
        a = (i + 0.5) * math.tau / 8
        z, h = 1.205, 0.12
        on = lambda u, at: ((r(at) + 0.085) * math.cos(math.pi / 8) * math.cos(a) - u * math.sin(a), (r(at) + 0.085) * math.cos(math.pi / 8) * math.sin(a) + u * math.cos(a), at)
        s.use(lit).add([on(-0.10, z), on(0, z - h), on(0.10, z), on(0, z + h)], [(0, 1, 2, 3)])
    kit.stand(s.mesh(), (SPIRE_X, SPIRE_Y, 1.05), 1, math.pi / 8, THING)
    lamps.light((SPIRE_X, SPIRE_Y - 0.9, 0.55), 46 if awake else 26, P.EIGHTH if awake else "#8fb0ff", 0.3)
    lamps.light((SPIRE_X - 1.0, SPIRE_Y - 2.2, 1.9), 26, "#a9c0ff", 0.5)
