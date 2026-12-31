"""What stands along the finale's trail: chapter 1's own things on the night
meadow, the hunt's lamps, what was dug out, and the hall's stones."""
import math

from houses import Make, Size, chimney, door, house, window
from kit import Shape, hue, timber
from things import iron
from vale import props as vale

from . import palette as P
from .earth import stone

GLOW = "#ffb04a"
# Where the lamps are at size 1: (x, y, z), power, colour.
LAMPS = {"huntLamp": (((0.0, -0.16, 0.74), 15.0, GLOW),), "cottage": (((-0.05, -0.62, 0.22), 6.0, GLOW),)}


def lit(power=1.2):
    return hue("#ffd27a", rough=0.3, glow=power, mottle=0.05, worn=0, vary=0)


def cottage(seed):
    """A Pillarfoot home, its windows alight. As big as the layout says: 1.1
    wide."""
    s = Shape("cottage", seed)
    make = Make(wall=hue("#cdb08a", second="#b5946c", mottle=0.12, worn=0.3), trim=timber("#8f6440"), roof=hue("#a5523c", second="#c0694a", mottle=0.16, worn=0.3), ridge=hue("#7c3a28"), door=timber("#6f4a30"), glass=lit(1.0), boards=0)
    size = Size(wide=0.86, deep=0.56, wall=0.40, roof=0.36)
    house(s, size, make)
    door(s, size, make, 0.0, arch=True)
    for u in (-0.28, 0.28):
        window(s, size, make, u, 0.23, 0.15, 0.15)
    chimney(s, 0.24, 0.10, 0.52, 0.34, hue("#a79d8d", mottle=0.2), hue("#8b8478"))
    return s.mesh()


def hunt_lamp(seed):
    """A lantern on a bent iron hook, its foot held by stones."""
    s = Shape("huntLamp", seed)
    s.use(iron()).tube([(0.05, 0, -0.05), (0.05, 0, 0.45), (0.045, 0, 0.86), (0.02, 0, 0.945), (-0.045, 0, 0.955), (-0.075, 0, 0.90)], [0.019, 0.016, 0.014, 0.012, 0.010, 0.006], 8)
    for i in range(6):
        a = i * math.tau / 6
        s.use(stone(i)).ball((0.05 + 0.075 * math.cos(a), 0.075 * math.sin(a), 0.015), 0.042, (1, 1, 0.75), 2, 0.3)
    s.use(iron()).lathe([(0.001, 0.905), (0.022, 0.890), (0.062, 0.845), (0.066, 0.832), (0.050, 0.830)], 6, (-0.075, 0, 0), smooth=False)
    s.use(lit(1.6)).lathe([(0.044, 0.700), (0.052, 0.832)], 6, (-0.075, 0, 0), smooth=False)
    s.use(iron()).lathe([(0.030, 0.672), (0.056, 0.682), (0.056, 0.702), (0.040, 0.704)], 6, (-0.075, 0, 0), smooth=False)
    for i in range(6):
        a = i * math.tau / 6
        s.tube([(-0.075 + 0.047 * math.cos(a), 0.047 * math.sin(a), 0.70), (-0.075 + 0.055 * math.cos(a), 0.055 * math.sin(a), 0.834)], 0.005, 5)
    return s.mesh()


def heap(name, seed, colours, wide, tall, stones=9):
    """A heap of dug earth, clods and stones run down its sides."""
    s = Shape(name, seed)
    r = s.rnd
    soils = [hue(c, second=d, mottle=0.22, grain=16, bump=0.9, worn=0.06) for c, d in colours]
    for i in range(46):
        a, d = r.uniform(0, math.tau), r.random() ** 0.7
        x, y = d * wide * 0.46 * math.cos(a), d * wide * 0.26 * math.sin(a)
        s.use(soils[i % len(soils)]).ball((x, y, tall * 0.72 * (1 - d ** 1.6)), (0.13 + 0.07 * (1 - d)) * wide / 1.2, (1.25, 1, 0.75), 2, 0.4)
    for i in range(26 + stones):
        a, d = r.uniform(0, math.tau), r.uniform(0.75, 1.15)
        q = r.uniform(0.012, 0.035) if i >= stones else r.uniform(0.035, 0.075)
        s.use(stone(i) if i < stones else soils[0]).ball((d * wide * 0.5 * math.cos(a), d * wide * 0.30 * math.sin(a), max(0.01, tall * 0.62 * (1 - d) + 0.02)), q, (1.25, 1, 0.8), 1, 0.4)
    return s


def dug_heap(seed):
    s = heap("dugHeap", seed, ((P.EARTH, P.EARTH_DARK), (P.EARTH_LIT, P.EARTH)), 1.22, 0.44)
    # Pangrove digs with claws, but the spade is there to look busy
    s.use(timber("#a87b4d")).tube([(0.36, -0.10, 0.20), (0.47, -0.13, 0.66)], [0.017, 0.015], 8)
    s.use(timber("#8f6440")).tube([(0.415, -0.13, 0.665), (0.525, -0.13, 0.640)], 0.016, 8)
    s.use(iron()).box((0.33, -0.095, 0.12), (0.13, 0.02, 0.20), 0.01, (0.05, 0.23, 0))
    return s.mesh()


def fresh_heap(seed):
    return heap("freshHeap", seed, ((P.EARTH_LIT, P.EARTH), (P.EARTH, P.EARTH_DARK)), 1.10, 0.40, 12).mesh()


def moss(n=0):
    return hue((P.MOSS, P.MOSS_LIT, "#3f7566")[n % 3], second=P.MOSS_LIT, mottle=0.24, grain=34, bump=0.9, worn=0)


def moss_seat(seed):
    """A bed of deep moss, small ferns and stones at its edge."""
    s = Shape("mossSeat", seed)
    r = s.rnd
    for i in range(40):
        a, d = r.uniform(0, math.tau), r.random() ** 0.6
        s.use(moss(i)).ball((d * 0.44 * math.cos(a), d * 0.30 * math.sin(a), 0.015 + 0.05 * (1 - d)), r.uniform(0.07, 0.115), (1.25, 1, 0.7), 2, 0.22)
    for i in range(7):
        a = i * math.tau / 7 + 0.3
        s.use(stone(i)).ball((0.53 * math.cos(a), 0.36 * math.sin(a), 0.02), r.uniform(0.025, 0.05), (1.3, 1, 0.8), 2, 0.4)
    return s.mesh()


def moss_tuft(seed):
    s = Shape("mossTuft", seed)
    for i in range(9):
        a, d = s.rnd.uniform(0, math.tau), s.rnd.random() * 0.11
        s.use(moss(i)).ball((d * 1.4 * math.cos(a), d * math.sin(a), 0.005), s.rnd.uniform(0.03, 0.06), (1.3, 1, 0.65), 2, 0.25)
    return s.mesh()


def shard(seed):
    """What has come down from the roof: a few broken pieces."""
    s = Shape("shard", seed)
    for i in range(5):
        a = i * 1.7 + seed
        s.use(stone(i)).ball((0.09 * math.cos(a), 0.06 * math.sin(a), 0.02), s.rnd.uniform(0.025, 0.065), (1.3, 1, 0.8), 1, 0.5)
    return s.mesh()


def root_fern(seed):
    """Fronds that rise and bow over, leaflets down both their sides."""
    s = Shape("rootFern", seed)
    r = s.rnd
    greens = [hue(c, second=d, mottle=0.16, grain=26, worn=0.05) for c, d in (("#7fc083", "#5f9f6c"), ("#a3d899", "#7dba7c"), ("#66a877", "#4a8a63"))]
    for i in range(10):
        a = i * math.tau / 10 + r.uniform(-0.2, 0.2)
        long, up = r.uniform(0.20, 0.30), r.uniform(0.24, 0.42)
        at = lambda u: (long * u * math.cos(a), long * u * math.sin(a) * 0.8, up * math.sin(u * 2.1) * 0.95 + 0.01)
        s.use(greens[i % 3]).tube([at(u / 7) for u in range(8)], [0.009, 0.008, 0.007, 0.006, 0.005, 0.004, 0.003, 0.001], 5)
        for k in range(3, 15):
            u = k / 15
            x, y, z = at(u)
            size = 0.085 * math.sin(math.pi * min(1, u * 1.02)) ** 0.7 + 0.012
            for side in (-1, 1):
                b = a + side * 1.15
                tip = (x + size * math.cos(b), y + size * math.sin(b), z - size * 0.25)
                w = size * 0.24
                s.add([(x, y, z), (x + size * 0.5 * math.cos(b) + w * math.cos(a), y + size * 0.5 * math.sin(b) + w * math.sin(a), z + 0.004), tip, (x + size * 0.5 * math.cos(b) - w * math.cos(a), y + size * 0.5 * math.sin(b) - w * math.sin(a), z + 0.004)], [(0, 1, 2, 3), (3, 2, 1, 0)])
    return s.mesh()


def standing_stone(seed):
    """A dressed block on end, leaning a little, a root grown over it."""
    from .court import slate
    from .wood import bark, smooth_line
    s = Shape("standingStone", seed)
    lean = 0.05 if seed % 2 else -0.06
    s.use(slate(seed)).box((0, 0, 0.27), (0.40, 0.30, 0.68), 0.035, (0.03, lean, 0.12))
    s.use(slate(seed + 1)).box((0.005, -0.150, 0.33), (0.26, 0.016, 0.40), 0.006, (0.03, lean, 0.12))
    side = 1 if seed % 2 else -1
    over = [(side * 0.36, 0.08, -0.04), (side * 0.27, 0.05, 0.22), (side * 0.16, 0.0, 0.62), (0.0, -0.10, 0.66), (-side * 0.08, -0.20, 0.46), (side * 0.06, -0.215, 0.24), (-side * 0.10, -0.24, 0.06), (-side * 0.30, -0.30, -0.03)]
    line = [tuple(p) for p in smooth_line(over, 5)]
    s.use(bark(1)).tube(line, [0.034 - 0.022 * i / len(line) for i in range(len(line))], 9)
    s.use(bark(0)).tube([(side * 0.18, 0.02, 0.50), (side * 0.215, -0.13, 0.30), (side * 0.20, -0.20, 0.10), (side * 0.34, -0.26, -0.02)], [0.022, 0.020, 0.018, 0.006], 8)
    for i in range(9):
        a = i * math.tau / 9
        s.use(moss(i)).ball((0.24 * math.cos(a), 0.20 * math.sin(a), 0.0), 0.055, (1.3, 1, 0.6), 2, 0.3)
    return s.mesh()


def fallen_stone(seed):
    from .court import slate
    s = Shape("fallenStone", seed)
    s.use(slate(seed)).box((0, 0, 0.13), (0.40, 0.28, 0.27), 0.03, (0.05, 0.10 if seed % 2 else -0.08, 0.35))
    for i in range(5):
        a = i * 1.4 + seed
        s.use(stone(i)).ball((0.27 * math.cos(a), 0.20 * math.sin(a), 0.01), s.rnd.uniform(0.02, 0.045), (1.3, 1, 0.8), 2, 0.4)
    return s.mesh()


KINDS = {kind: vale.KINDS[kind] for kind in ("pine", "signpost", "bush", "rock", "flowers")} | {
    "cottage": cottage, "huntLamp": hunt_lamp, "dugHeap": dug_heap, "freshHeap": fresh_heap, "mossSeat": moss_seat,
    "rootFern": root_fern, "standingStone": standing_stone, "fallenStone": fallen_stone,
}
