"""The zone's cover. Four kinds, told apart by their outline: a shut
gate crystal grew on, a long low wall, a rock that crystals broke out of and a
pylon. Each fills its solid footprint and is nowhere drawn outside it."""
import courtkit  # noqa: F401
import bpy
import kit
import numpy as np
from built import Built, at
from rock import Beds, Cut, Stone, block, chipped

from . import palette as P
from .crystal import cluster, crystal
from .stairs import stairs


def wall():
    return kit.hue(P.WALL, second=P.WALL_DARK, grain=15, mottle=0.10, bump=0.35, worn=0.42, vary=0)


def lit_wall():
    return kit.hue(P.WALL_LIT, second=P.WALL, grain=15, mottle=0.10, bump=0.35, worn=0.42, vary=0)


def cap():
    return kit.hue(P.CAP, second=P.WALL_LIT, grain=15, mottle=0.08, bump=0.30, worn=0.40, vary=0)


def courses(s, x0, x1, back, front, low, high, rows, long, seed):
    """Cut stones in rows that break joint, each a little its own tone."""
    r = np.random.default_rng(seed)
    step = (high - low) / rows
    for k in range(rows):
        many = max(1, round((x1 - x0) / long))
        cuts = np.linspace(x0, x1, many + 1)
        if k % 2 and many > 1:
            cuts = np.concatenate([[x0], (cuts[:-1] + cuts[1:]) / 2, [x1]])
        for a, b in zip(cuts, cuts[1:]):
            s.use(lit_wall() if r.random() > 0.55 else wall())
            s.block(a + 0.3, b - 0.3, back, front - float(r.uniform(0, 1.2)), low + step * k, low + step * (k + 1) - 0.4, 0.014)


def sealed(s, middle, inner, low, spring, front, back):
    """The gate's two stone leaves, shut, with one rune let in across them."""
    top = spring + 3 + inner
    for side in (-1, 1):
        edge = [(middle + side * 0.5, low), (middle + side * 0.5, top - 1)]
        edge += [(middle + side * inner * np.sin(t), spring + 3 + inner * np.cos(t)) for t in np.linspace(0.12, np.pi / 2, 10)]
        edge.append((middle + side * inner, low))
        s.use(cap()).solid(*([(a, d, u) for a, u in (edge if side < 0 else edge[::-1])] for d in (front, back)))
    s.use(kit.hue(P.AMBER_LIT, glow=0.35, worn=0, vary=0, mottle=0.05))
    heart = (low + top) / 2 - 1
    big = min(inner * 0.5, (top - low) / 2 / 1.45 - 3)   # whole, clear of the arch
    turn = [2 * np.pi * k / 24 for k in range(24)]
    for p, q in zip(turn, turn[1:] + turn[:1]):
        ring = [(middle + r * np.cos(t), heart + r * np.sin(t)) for r, t in ((big - 1.3, p), (big + 1.3, p), (big + 1.3, q), (big - 1.3, q))]
        s.solid(*([(a, d, u) for a, u in ring] for d in (front + 0.5, front - 3)))
    s.block(middle - 1.3, middle + 1.3, front - 3, front + 0.5, heart - big * 1.45, heart + big * 1.45, 0.002)


def gate(name, x, y, w, h, seed):
    """An old gate, shut: two posts under a round arch and a cap, with crystal
    grown out of its top."""
    s, front, deep = Built(name), y + h - 1, 19
    back, middle = front - deep, x + w / 2
    high = h - deep - 2 - 27      # the cap's top; the crystal stands on it
    inner = w * 0.27
    spring = high - 19 - inner
    courses(s, x + 0.5, x + w - 0.5, back, front, 0, 10, 1, w / 3, seed)
    for a, b in ((x + 3, middle - inner), (middle + inner, x + w - 3)):
        courses(s, a, b, back + 1, front - 2, 10, spring, max(2, round((spring - 10) / 13)), 99, seed + int(a))
        s.use(cap()).block(a - 1.2, b + 1.2, back + 1, front - 1, spring - 1.5, spring + 3)
    sealed(s, middle, inner, 10, spring, front - 7, back + 2)
    s.use(wall())
    left, right, over = x + 3, x + w - 3, high - 9
    bow = [(middle - inner * np.cos(t), spring + 3 + inner * np.sin(t)) for t in np.linspace(0, np.pi, 25)]
    around = [(right, over), (left, over), (left, spring + 2), (middle - inner, spring + 2), *bow, (middle + inner, spring + 2), (right, spring + 2)]
    s.solid(*([(a, d, u) for a, u in around] for d in (front - 3, back + 1)))
    s.use(lit_wall())
    for k in range(9):
        p, q = (np.pi * (k + e) / 9 for e in (0.03, 0.97))
        ring = [(middle + r * np.cos(t), spring + 3 + r * np.sin(t)) for r, t in ((inner - 1, p), (inner + 6, p), (inner + 6, q), (inner - 1, q))]
        s.solid(*([(a, d, u) for a, u in ring] for d in (front - 1.4, front - 6)))
    s.use(cap()).block(x + 0.5, x + w - 0.5, back, front, high - 9, high)
    cluster(s, middle, front - 12, high, w * 0.78, 29, seed, 5, 5)
    return s.done()


def long_wall(name, x, y, w, h, seed):
    """A wall that runs away from us, its coping gone in two places."""
    s, front, high = Built(name), y + h - 1, 40
    r = np.random.default_rng(seed)
    back = y + high + 1
    many = 6
    cuts = np.linspace(back, front, many + 1)
    gone = (1, 4) if seed % 2 else (2, 4)
    for k in range(many):
        a, b = cuts[k], cuts[k + 1]
        low = 12 + 5 * (k % 2) if k in gone else 0
        courses(s, x + 2, x + w - 2, a, b - (0 if k < many - 1 else 2), 0, high - 9 - low, 2 if low else 3, 34, seed + k)
        if not low:
            s.use(cap() if r.random() > 0.3 else lit_wall()).block(x + 0.5, x + w - 0.5, a + 0.4, b - 0.4, high - 9, high, 0.02)
            s.use(wall()).block(x + w / 2 - 13, x + w / 2 + 13, a + 6, b - 6, high - 1, high + 0.8, 0.006)
        else:
            cluster(s, x + w / 2 + (8 if k % 2 else -8), (a + b) / 2 + 6, high - 9 - low, w * 0.66, 30, seed + k, 4)
    return s.done()


STONE = Stone(tones=P.ROCK, top=P.WALL_LIT, dust=P.SAND, crack="#4d3527", bed=0.17, seed=5)
CUT = Cut(profile=((0, 0.02), (0.3, 0.0), (0.8, 0.015), (1, 0.03)), lumps=0.02, beds=0.014, cracks=0.025, apart=0.32, chips=0.012, dust=0.04, round=0.014, fine=0.009, lip=0.7, broken=0.02)


def outcrop(name, x, y, w, h, seed):
    """Rock the crystals broke through: a low step in front, a higher one behind."""
    beds, front, turned = Beds(STONE), y + h - 1, seed % 2
    a, b = (0.0, 0.70) if turned else (0.30, 1.0)
    low = block(name, chipped(x + 0.8, front - 26, x + w - 0.8, front - 0.5, 9, seed), 15, STONE, beds, CUT, seed=seed)
    tall = block(name + "-b", chipped(x + a * w + 1.5, front - 34, x + b * w - 1.5, front - 9, 8, seed + 1), 31, STONE, beds, CUT, seed=seed + 1)
    s = Built(name + "-c")
    middle = x + w * (a + b) / 2
    cluster(s, middle, front - 23, 26, w * 0.62, h - 26 - 31, seed, 5)
    side = x + w * (0.83 if turned else 0.17)
    crystal(s, side, front - 14, 12, 5.5, 27, 0.12 if turned else -0.12, lit=True)
    crystal(s, side + (-9 if turned else 9), front - 9, 11, 4, 16, 0.05)
    return joined([low, tall, s.done()])


def pylon(name, x, y, w, h, seed):
    """Two steps, a slender tapering shaft with a rune in it, and a crystal
    for its point."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    courses(s, x + 0.5, x + w - 0.5, front - 32, front, 0, 11, 1, w / 3, seed)
    s.use(cap()).block(x + 7, x + w - 7, front - 29, front - 3, 11, 17)
    deep, foot, top = front - 16, 17, 58
    half = lambda up: w * (0.29 - 0.09 * (up - foot) / (top - foot))   # the shaft's half width there
    near = lambda up: deep + half(up) * 0.42
    s.use(lit_wall())
    for low, high in ((foot, 30), (30.6, 44), (44.6, top)):
        ring = lambda way: [(middle + sx * half(u), deep + way * half(u) * 0.42, u) for sx, u in ((-1, low), (1, low), (1, high), (-1, high))]
        s.solid(ring(1), ring(-1))
    s.use(cap()).block(middle - half(top) - 3, middle + half(top) + 3, deep - half(top) * 0.42 - 2, near(top) + 2, top, top + 6)
    s.use(kit.hue(P.AMBER_LIT, glow=0.35, worn=0, vary=0, mottle=0.05))
    for dx, low, high, half_wide in ((0, 23, 53, 1.5), (5.2, 43, 46, 5.2), (-5.2, 32, 35, 5.2)):
        s.block(middle + dx - half_wide, middle + dx + half_wide, near(low) - 6, near(low) + 0.5, low, high, 0.002)
    cluster(s, middle, deep + 1, top + 5, w * 0.48, h - 20 - top - 2, seed, 3, 2)
    return s.done()


KINDS = dict(gates=gate, walls=long_wall, crystals=outcrop, captain=outcrop, pylons=pylon)


def joined(parts):
    """One piece of cover is one thing to hide, show and draw round."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]


def cover(layout):
    kind = {i: KINDS[name] for name, those in layout["sets"].items() for i in those if i != layout["stairs"] and name in KINDS}
    kind[layout["stairs"]] = stairs
    return [kind[i](f"cover-{i}", o["x"], o["y"], o["w"], o["h"], 20 + 7 * i) for i, o in enumerate(layout["cover"])]
