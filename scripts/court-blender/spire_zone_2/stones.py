"""The second zone's cover: a sluice gate under a shell, a sea wall with water
along its top, a reef rock with coral and aquamarine, a small beacon. Each fills
its solid footprint and is nowhere drawn outside it."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from built import Built, at
from rock import Beds, Cut, block, rounded

from spire import stones
from spire.crystal import cluster, crystal
from spire.stones import cap, courses, joined, lit_wall, rock_of

from .palette import BRONZE, BRONZE_DARK, CORAL, CORAL_TIP


def bronze(col=BRONZE, second=BRONZE_DARK):
    return kit.hue(col, second=second, rough=0.55, metal=0.25, grain=12, mottle=0.14, bump=0.2, worn=0.5, vary=0)


def water(p):
    return kit.hue(p.vein, second=p.crystal_deep, rough=0.25, mottle=0.08, bump=0.05, worn=0, vary=0)


def glowing(p):
    return kit.hue(p.crystal_lit, glow=0.35, rough=0.3, worn=0, vary=0, mottle=0.05)


def shell(s, p, x, up, r, front, back, ribs=7, core=7):
    """A scallop standing on its hinge: ribs that fan out, each round across and
    ending in an arc of its own."""
    face, proud, parts = front - 6, 5.0, 8
    edge = [(r - 4.5 + 4.5 * math.sin(math.pi * n / parts), proud * math.sin(math.pi * n / parts)) for n in range(parts + 1)]
    for k in range(ribs):
        s.use(cap(p) if k % 2 == 0 else lit_wall(p))
        rim = [(math.pi * (k + n / parts) / ribs, *edge[n]) for n in range(parts + 1)]
        spot = lambda a, far, near: (x + far * math.cos(a), near, up + far * math.sin(a))
        for (a, far_a, out_a), (b, far_b, out_b) in zip(rim, rim[1:]):
            s.face([spot(a, core, face), spot(a, far_a, face + out_a), spot(b, far_b, face + out_b), spot(b, core, face)])
            s.face([spot(a, far_a, face + out_a), spot(a, far_a, face), spot(b, far_b, face), spot(b, far_b, face + out_b)])
        outline = [(x + core * math.cos(a), up + core * math.sin(a)) for a in (rim[-1][0], rim[0][0])] + [(x + far * math.cos(a), up + far * math.sin(a)) for a, far, _ in rim]
        s.solid(*([(a, d, u) for a, u in outline] for d in (face, back)))


def gate(p, name, x, y, w, h, seed):
    """A sluice, shut: a bronze leaf between two posts, a shell for its arch and
    a pearl of aquamarine at the hinge."""
    s, front, deep = Built(name), y + h - 1, 19
    back, middle = front - deep, x + w / 2
    r, inner = w / 2 - 1.5, w * 0.29
    spring = h - deep - 3 - r
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 9, 1, w / 3, seed)
    for a, b in ((x + 3, middle - inner), (middle + inner, x + w - 3)):
        courses(s, p, a, b, back + 1, front - 2, 9, spring - 6, max(2, round((spring - 15) / 12)), 99, seed + int(a))
    s.use(bronze()).block(middle - inner, middle + inner, back + 2, front - 8, 9, spring - 5, 0.004)
    many = 3
    for k in range(many):
        low = 11 + (spring - 18) * k / many
        s.use(bronze("#74b3a4", BRONZE)).block(middle - inner, middle + inner, front - 10, front - 5.5, low, low + 3.4, 0.006)
    s.use(bronze("#74b3a4", BRONZE)).block(middle - 2, middle + 2, front - 10, front - 4.5, 9, spring - 5, 0.006)
    s.use(cap(p)).block(x + 0.5, x + w - 0.5, back, front, spring - 6, spring + 1, 0.012)
    shell(s, p, middle, spring, r, front, back + 2)
    s.use(glowing(p)).ball(at(middle, front - 5, spring + 5), 0.062, n=3)
    return s.done()


def sea_wall(p, name, x, y, w, h, seed):
    """A wall that runs away from us, a channel of water let into its coping;
    aquamarine grew where it lies."""
    s, front, high = Built(name), y + h - 1, 38
    back = y + high + 1
    courses(s, p, x + 2, x + w - 2, back, front - 2, 0, high - 8, 2, 34, seed)
    s.use(water(p)).block(x + 1.4, x + w - 1.4, back, front - 1.4, 13.2, 16.2, 0.004)
    # Coping stones down both sides and across the ends.
    long, many = front - back, 5
    for a, b in ((x + 0.5, x + 25), (x + w - 25, x + w - 0.5)):
        for k in range(many):
            s.use(cap(p)).block(a, b, back + long * k / many + 0.4, back + long * (k + 1) / many - 0.4, high - 8, high, 0.02)
    for a, b in ((back, back + 15), (front - 15, front)):
        s.use(cap(p)).block(x + 25.4, x + w - 25.4, a, b, high - 8, high, 0.02)
    s.use(water(p)).block(x + 25, x + w - 25, back + 15, front - 15, high - 8, high - 2.5, 0)
    for k, t in enumerate((0.30, 0.74) if seed % 2 else (0.36, 0.80)):
        cluster(s, p, x + w / 2, back + long * t, high - 3, w * 0.52, 36, seed + k, 4, 4)
    return s.done()


REEF = Cut(profile=((0, 0.02), (0.35, 0.0), (0.8, 0.03), (1, 0.07)), lumps=0.05, beds=0.008, cracks=0.03, apart=0.34, chips=0.016, dust=0.03, round=0.07, fine=0.009, lip=0.5)


def coral(s, x, y, up, tall, seed, spread=0.5):
    """A branching coral: each arm forks twice and ends in a pale round tip."""
    r = np.random.default_rng(seed)

    def grow(a, b, u, lean, long, thick, left):
        c, v = a + math.sin(lean) * long, u + math.cos(lean) * long
        d = b + float(r.uniform(-2, 2))
        s.use(kit.hue(CORAL, second=CORAL_TIP, mottle=0.12, bump=0.25, grain=20, worn=0.3, vary=0)).rod([(a, b, u), ((a + c) / 2 + float(r.uniform(-0.8, 0.8)), (b + d) / 2, (u + v) / 2), (c, d, v)], thick, 9)
        if left:
            for way in (-1, 1):
                grow(c, d, v, lean + way * spread * float(r.uniform(0.7, 1.1)), long * float(r.uniform(0.66, 0.84)), thick * 0.82, left - 1)
        else:
            s.use(kit.hue(CORAL_TIP, mottle=0.06, bump=0.1, worn=0, vary=0)).ball(at(c, d, v), thick * 1.25 / 100, n=2)

    grow(x, y, up - 2, 0.0, tall * 0.40, 2.3, 2)


def reef(p, name, x, y, w, h, seed):
    """Two worn humps of rock: coral on the low one, aquamarine on the high."""
    stone = rock_of(p)
    beds, front, turned = Beds(stone), y + h - 1, seed % 2
    a, b = (0.0, 0.70) if turned else (0.30, 1.0)
    low = block(name, rounded(x + 0.8, front - 27, x + w - 0.8, front - 0.5, 0.62, uneven=0.05, seed=seed), 14, stone, beds, REEF, seed=seed)
    tall = block(name + "-b", rounded(x + a * w + 1.5, front - 34, x + b * w - 1.5, front - 9, 0.7, uneven=0.10, seed=seed + 1), 30, stone, beds, REEF, seed=seed + 1)
    s = Built(name + "-c")
    cluster(s, p, x + w * (a + b) / 2, front - 23, 25, w * 0.60, h - 26 - 32, seed, 5)
    side, way = x + w * (0.80 if turned else 0.20), 1 if turned else -1
    coral(s, side, front - 12, 13, 27, seed)
    coral(s, side - way * 20, front - 7, 12, 15, seed + 3)
    crystal(s, p, side - way * 34, front - 8, 11, 4, 15, -0.10 * way, lit=True)
    return joined([low, tall, s.done()])


def beacon(p, name, x, y, w, h, seed):
    """A small round light on a square foot, a crystal for its flame."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    axis = front - 16
    courses(s, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 11, 1, w / 3, seed)
    s.use(cap(p)).block(x + 7, x + w - 7, front - 29, front - 3, 11, 17)
    s.use(lit_wall(p)).round(middle, axis, [(0, 16), (20.5, 16), (19, 32), (18, 32)], close=False)
    s.use(water(p)).round(middle, axis, [(18.2, 31.5), (18.9, 32), (17.9, 41), (17, 41.5)], close=False)
    s.use(lit_wall(p)).round(middle, axis, [(17, 41), (17.9, 41), (16.5, 55), (0, 55)], close=False)
    s.use(cap(p)).round(middle, axis, [(15, 51), (21.5, 54), (21.5, 57), (0, 57)], close=False)
    s.use(glowing(p)).round(middle, axis, [(0, 56), (7.5, 58), (9, 66), (6.5, 78), (0, 84)], n=8, smooth=False, close=False)
    for k in range(6):
        t = math.tau * (k + 0.5) / 6
        s.use(bronze()).rod([(middle + 12.5 * math.cos(t), axis - 12.5 * 0.65 * math.sin(t), up) for up in (56, 83)], 1.0, 6)
    s.use(bronze("#74b3a4", BRONZE)).round(middle, axis, [(0, 82), (14, 82), (14.5, 84), (10.5, 89), (5, 92), (0, 93)], close=False)
    s.use(cap(p)).ball(at(middle, axis, 94.5), 0.028, n=2)
    return s.done()


def cover(p, layout):
    return stones.cover(p, layout, dict(gates=gate, walls=sea_wall, crystals=reef, captain=reef, pylons=beacon))
