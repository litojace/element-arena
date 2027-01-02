"""The hall's east: the nest somebody slept in, the rusted watering can, the
stone someone sat on (roots-nest.ts, roots-props.ts)."""
import math

import trailkit  # noqa: F401
import kit
from kinds import GROUND, LITTLE, THING
from kit import Shape, hue
from roots import palette as P
from roots.props import moss_tuft, root_fern
from roots.wood import smooth_line
from roots_deep.cave import heave
from roots_deep.dug import heap
from roots_deep.matter import green, slab_stone
from roots_deep.views import PANEL, lying

SEED = 2581                                   # where the seed went in, and the nest is now
size_at = lambda row: PANEL.away_at(row) / PANEL.focal   # one of the picture's units, there


def at(unit, row):
    x, y, _ = lying(unit, row)
    return x, y, float(heave(x, y))


def bed(seed=919):
    """A low ring of moss and dry grass, its middle pressed down; one across."""
    s = Shape("bed", seed)
    r = s.rnd
    straws = [hue(c, second=d, mottle=0.14, grain=30, worn=0.2, vary=0) for c, d in (("#d9bb76", "#a98c54"), ("#bd9e60", "#8d7446"), ("#ead08f", "#bfa465"), ("#a5ae68", "#7f8b50"))]
    s.use(straws[1]).lathe([(0.43, -0.02), (0.44, 0.05), (0.39, 0.080), (0.31, 0.050), (0.20, 0.022), (0.001, 0.018)], 40, wobble=0.05)
    for i in range(70):
        a, d = r.uniform(0, math.tau), r.uniform(0.33, 0.47)
        s.use(green(i)).ball((d * math.cos(a), d * math.sin(a), 0.055), r.uniform(0.022, 0.045), (1.3, 1, 0.7), 2, 0.3)
    for i in range(560):                                        # wound round the ring
        a, long, u = r.uniform(0, math.tau), r.uniform(0.3, 0.8), r.random()
        d, z = 0.31 + 0.20 * u, 0.045 + 0.075 * math.sin(math.pi * u)
        if i % 3 == 0:                                          # down its outside, to the floor
            d, z = 0.455 + 0.05 * u, 0.008 + 0.055 * (1 - u)
        out = 0.05 if r.random() < 0.14 else 0.0
        line = [((d + out * k / 5 + 0.012 * math.sin(k * 2.1 + i)) * math.cos(a + long * k / 5), (d + out * k / 5 + 0.012 * math.sin(k * 2.1 + i)) * math.sin(a + long * k / 5), z + 0.012 * math.sin(k * 1.9 + i)) for k in range(6)]
        s.use(straws[i % 4]).tube(line, [0.002, 0.005, 0.0058, 0.0055, 0.004, 0.001], 5)
    for i in range(130):                                        # pressed flat, as it lay
        a, d, long = r.uniform(0, math.tau), 0.29 * r.random() ** 0.5, r.uniform(0.07, 0.15)
        x, y, t = d * math.cos(a), d * math.sin(a), r.uniform(-0.35, 0.05)
        s.use(straws[i % 3]).tube([(x - long * math.cos(t), y - long * math.sin(t), 0.026), (x, y, 0.036), (x + long * math.cos(t), y + long * math.sin(t), 0.026)], [0.002, 0.005, 0.001], 5)
    wood = hue(P.BARK_LIT, second=P.BARK, worn=0.3, vary=0)
    for a in (0.5, 1.15, 2.5, 3.6, 4.6, 5.75):                  # a few twigs and leaves worked in
        x, y, t = 0.42 * math.cos(a), 0.42 * math.sin(a), a + 1.35
        s.use(wood).tube([(x - 0.10 * math.cos(t), y - 0.10 * math.sin(t), 0.105), (x, y, 0.125), (x + 0.10 * math.cos(t), y + 0.10 * math.sin(t), 0.118)], [0.010, 0.009, 0.005], 7)
        s.tube([(x + 0.03 * math.cos(t), y + 0.03 * math.sin(t), 0.122), (x + 0.07 * math.cos(t + 0.8), y + 0.07 * math.sin(t + 0.8), 0.160)], [0.006, 0.003], 6)
    return s.mesh()


def hoofprints():
    """Two toes each, one after another round the nest."""
    s = Shape("hoofprints", 3)
    s.use(hue("#3d2a28", worn=0, mottle=0.1, vary=0))
    k = size_at(782)
    x, y, _ = lying(SEED, 782)
    for i in range(24):
        a = i * math.tau / 24
        out = (0.80 + (i % 2) * 0.09) * 330 * k
        px, py = x + out * math.cos(a), y + 0.86 * out * math.sin(a)
        for toe in (-1, 1):
            s.ball((px + toe * 0.012 * math.cos(a), py + toe * 0.012 * math.sin(a), float(heave(px, py)) + 0.004), 0.020, (0.6 + 0.4 * abs(math.sin(a)), 0.6 + 0.4 * abs(math.cos(a)), 0.25), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def watering_can(rusted):
    """One tall: body, spout with its rose, handle; rusted through, or new."""
    s = Shape("watering-can", 1 if rusted else 2)
    tin = [hue(c, second=d, rough=0.55, metal=0.25, mottle=0.30, grain=12, bump=0.5, worn=0.4, vary=0) for c, d in ((("#a8623a", "#7f7a92"), ("#8f4f30", "#c4803e")) if rusted else (("#8e90ac", "#a8aac2"), ("#7a7c9a", "#9a9cb8")))]
    s.use(tin[0]).lathe([(0.35, 0.0), (0.37, 0.04), (0.33, 0.86)], 30)
    s.use(tin[1])
    for z, r in ((0.05, 0.375), (0.30, 0.366), (0.62, 0.352), (0.86, 0.338)):
        s.lathe([(r - 0.01, z - 0.025), (r + 0.012, z - 0.015), (r + 0.012, z + 0.015), (r - 0.01, z + 0.025)], 30, close=False)
    s.use(hue("#2e2024", worn=0, vary=0)).lathe([(0.31, 0.862), (0.001, 0.866)], 30)
    s.use(tin[0]).tube([(-0.30, 0, 0.20), (-0.50, 0, 0.42), (-0.78, 0, 0.86)], [0.105, 0.070, 0.050], 14)
    s.use(tin[1]).tube([(-0.76, 0, 0.84), (-0.83, 0, 0.945), (-0.85, 0, 0.975)], [0.055, 0.125, 0.128], 18)
    s.tube([tuple(p) for p in smooth_line([(0.31, 0, 0.84), (0.50, 0, 0.97), (0.68, 0, 0.86), (0.70, 0, 0.60), (0.56, 0, 0.36), (0.34, 0, 0.27)], 7)], 0.040, 12)
    if rusted:                                                  # the hole the rust made
        s.use(hue("#22181c", worn=0, vary=0)).add([(x, -0.352 - 0.03 * (1 - abs(x) * 2), z) for x, z in ((0.02, 0.52), (-0.04, 0.32), (0.08, 0.22), (0.17, 0.33), (0.13, 0.49))], [(0, 1, 2, 3, 4)])
    return s.mesh()


def seat():
    """A dressed stone fallen flat, one across: a corner off, moss in its crack."""
    s = Shape("sitting-stone", 7)
    s.use(slab_stone(2)).box((-0.02, 0.0, 0.145), (0.96, 0.42, 0.31), 0.035)
    s.use(slab_stone(0)).ball((0.45, -0.20, 0.27), 0.085, (1.2, 0.9, 0.8), 2, 0.4)
    s.use(hue("#2e2024", worn=0, vary=0)).tube([(-0.17, 0.18, 0.301), (-0.15, 0.02, 0.303), (-0.18, -0.205, 0.300), (-0.14, -0.214, 0.17), (-0.17, -0.214, 0.06)], [0.004, 0.009, 0.010, 0.008, 0.003], 6)
    for i in range(34):
        u = s.rnd.random()
        z = 0.302 if u < 0.55 else 0.302 - 0.24 * (u - 0.55) / 0.45
        y = 0.18 - 0.38 * u / 0.55 if u < 0.55 else -0.212
        s.use(green(i)).ball((-0.16 + s.rnd.uniform(-0.035, 0.035), y, z), s.rnd.uniform(0.012, 0.028), (1.2, 1, 0.7), 2, 0.3)
    return s.mesh()


def fallen():
    for unit, row, wide, seed in ((2405, 652, 74, 11), (2502, 669, 50, 15)):
        s = Shape("fallen-block", seed)
        s.use(slab_stone(seed)).box((0, 0, 0.20), (1.0, 0.72, 0.44), 0.05, (0.03, 0.05, 0.42))
        kit.stand(s.mesh(), at(unit, row), wide * size_at(row), index=THING)


def stand(now=True):
    if now:
        hoofprints()
        x, y, z = at(SEED, 776)
        kit.stand(bed(), (x, y, z), 340 * size_at(776), index=THING).scale.z *= 1.6
    else:
        kit.stand(heap(5, 1.0, 0.22, 110), at(SEED, 784), 190 * size_at(784), index=THING)
    kit.stand(watering_can(now), at(2852, 757), 112 * size_at(757), index=THING)
    kit.stand(seat(), at(3017, 738), 268 * size_at(738), index=THING)
    for unit, row, tall, seed in ((3182, 744, 104, 21), (1458, 636, 50, 22)):
        kit.stand(root_fern(seed), at(unit, row), tall * size_at(row) / 0.40, index=LITTLE)
    for i, (unit, row) in enumerate(((3105, 742), (1470, 640), (820, 690), (3215, 756), (2210, 612))):
        kit.stand(moss_tuft(i), at(unit, row), 1.0, i, index=THING)
    fallen()
