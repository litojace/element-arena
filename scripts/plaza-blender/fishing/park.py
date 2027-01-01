"""The park across the pond: trees in groups that overlap, a clearing with a
gazebo and the path to it, bushes, a fence, lamps. Everything is placed by the
column of the picture and by how far up the lawn it stands (px)."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UP
from kinds import GRASS, LITTLE, PAVING, THING
from plants.grove import flowers
from plaza import gazebo, lamp
from plaza import palette as P

from .view import WIDE, on_lawn

# Column, up the lawn, habit, greens, how tall (px), which one.
TREES = (
    # the near corner on the left: an oak, birches behind it, a cherry over the water
    (70, 14, "oak", "green", 262, 0), (-40, 34, "fir", "fir", 250, 1), (232, 40, "fir", "fir", 214, 2), (300, 30, "birch", "lime", 226, 0),
    (362, 24, "birch", "lime", 188, 4), (455, 32, "oak", "deep", 180, 1), (610, -8, "cherry", "blossom", 196, 0), (728, 26, "fruit", "autumn", 132, 1),
    (690, 42, "fir", "fir", 176, 0),
    # one old oak by itself at the edge of the clearing
    (842, 40, "oak", "lime", 150, 2), (1330, 42, "cherry", "blossom", 122, 1), (1392, 46, "birch", "lime", 140, 2),
    # the far group: a willow at the water, firs, an oak turned gold
    (1585, 30, "oak", "deep", 200, 3), (1690, 38, "fir", "fir", 232, 4), (1760, 40, "fir", "fir", 184, 0), (1790, -6, "willow", "willow", 214, 0),
    (1985, 22, "oak", "autumn", 208, 1), (2100, 36, "birch", "lime", 210, 1), (2165, 30, "cherry", "blossom", 156, 2),
    (2290, 38, "fir", "fir", 226, 5), (2380, 12, "oak", "green", 250, 2), (2560, 28, "oak", "deep", 236, 4),
)
BUSHES = (
    (180, 8, "deep", 62, "rose"), (250, 4, "green", 48, ""), (520, 14, "green", 60, "mix"), (800, 12, "deep", 54, "mix"), (850, 20, "green", 44, ""),
    (900, 34, "green", 34, "rose"), (1232, 36, "deep", 36, "mix"), (1480, 14, "green", 56, "rose"), (1540, 8, "lime", 44, ""), (1900, 10, "deep", 58, "mix"),
    (2060, 6, "green", 50, "rose"), (2230, 12, "lime", 58, ""), (2290, 6, "deep", 50, "mix"), (2480, 4, "green", 60, "rose"),
)
LAMPS = (566, 1172, 1592, 2050)   # the game lights them there at night (scene-frame.ts)
# Between the chat button and the tabs on every phone, so its roof is in the open.
GAZEBO = (1020, 36, 168)          # column, up, px across
PATH = ((1236, -21, 74), (1206, -6, 58), (1140, 10, 42), (1070, 24, 32), (1022, 34, 24))  # column, up, px across


def lawn():
    """Up from the water: its shade, its light and drifts of both."""
    cols, ups = np.linspace(-300, WIDE + 300, 180), np.linspace(-26, 60, 60)
    s = kit.Shape("lawn").use(kit.hue(P.GRASS, second=P.GRASS_LIT, rough=1.0, mottle=0.34, grain=2.0, bump=0.3, worn=0, vary=0))
    s.sheet([[on_lawn(c, u + 3.0 * math.sin(c / 210) * max(0, u / 40))[0] for c in cols] for u in ups])
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def tufts(r, many=2600):
    """Longer grass here and there, and daisies in it."""
    s = kit.Shape("tuft", 2)
    for _ in range(9):
        a, out = s.rnd.uniform(0, math.tau), s.rnd.uniform(0.2, 0.6)
        s.use(kit.hue((P.GRASS, P.GRASS_LIT, P.GRASS_DEEP)[s.rnd.randrange(3)], worn=0, vary=0.05))
        c, d = math.cos(a), math.sin(a)
        s.sheet([[(c * out * t * t - 0.07 * (1 - t), d * out * t * t, t), (c * out * t * t + 0.07 * (1 - t), d * out * t * t, t)] for t in (0, 0.5, 1.0)], both=True)
    blades = s.mesh()
    daisy = kit.Shape("daisy", 1).use(kit.hue("#ffffff", worn=0, vary=0)).ball((0, 0, 0.8), 0.32, (1, 1, 0.6), 2)
    daisy = daisy.use(kit.hue("#ffcf4a", worn=0, vary=0)).ball((0, -0.2, 0.95), 0.14, (1, 1, 0.8), 2).mesh()
    for _ in range(many):
        c, up = r.uniform(-40, WIDE + 40), -21 + 62 * r.random() ** 1.7
        wave = math.sin(c / 97 + up / 9) + math.sin(c / 41)
        if wave < -0.2 and up > -17 or on_path(c, up):
            continue
        at, px = on_lawn(c, up)
        kit.stand(blades, at, px * r.uniform(6, 13) * (1.25 if up < -14 else 1.0), r.uniform(0, math.tau), index=LITTLE)
        if wave > 1.1 and r.random() < 0.35:
            kit.stand(daisy, at, px * r.uniform(5, 7.5), index=LITTLE)


def on_path(c, up):
    ups = [p[1] for p in PATH]
    return ups[0] <= up <= ups[-1] and abs(c - np.interp(up, ups, [p[0] for p in PATH])) < np.interp(up, ups, [p[2] for p in PATH]) * 0.55


def path():
    s = kit.Shape("way").use(kit.hue("#ecdcb6", second="#d9c496", rough=1, mottle=0.2, grain=6, bump=0.2, worn=0, vary=0))
    ups = np.linspace(PATH[0][1], PATH[-1][1], 24)
    rows = []
    for u in ups:
        c, w = (np.interp(u, [p[1] for p in PATH], [p[i] for p in PATH]) for i in (0, 2))
        row = []
        for k in np.linspace(-0.5, 0.5, 9):
            (x, y, z), _ = on_lawn(c + w * k * (1 + 0.10 * math.sin(u * 1.3 + 9 * k)), u)
            row.append((x, y, z + 0.012 * (1 - (2 * k) ** 2)))
        rows.append(row)
    s.sheet(rows)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def fence():
    """Low rails round the clearing, their ends in the bushes."""
    s = kit.Shape("fence", 5)
    k = 0.55
    for x0, x1 in ((470, 860), (1420, 1660)):
        spots = [on_lawn(c, 24 + 5 * math.sin(c / 170))[0] for c in np.arange(x0, x1, 36)]
        for x, y, z in spots:
            s.use(kit.timber("#cf9f6d", P.WOOD_DARK, vary=0)).tube([(x, y, z - 0.05), (x, y, z + 0.32 * k)], 0.030 * k, 8)
        for up in (0.13, 0.25):
            for a, b in zip(spots, spots[1:]):
                s.use(kit.timber("#d9ac79", P.WOOD_DARK, vary=0)).tube([(a[0], a[1] - 0.03 * k, a[2] + up * k), (b[0], b[1] - 0.03 * k, b[2] + up * k)], 0.021 * k, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(grove, r):
    lawn()
    path()
    tufts(r)
    fence()
    for col, up, habit, greens, tall, which in TREES:
        at, px = on_lawn(col, up)
        grove.stand(habit, greens, which, at, tall * px)
    for i, (col, up, greens, tall, bloom) in enumerate(BUSHES):
        at, px = on_lawn(col, up)
        bush = grove.stand("shrub", greens, i, at, tall * px)
        if bloom:
            kit.stand(flowers(f"bloom{i}", bush, P.ROSES if bloom == "rose" else P.FLOWER_MIX, 16, 0.062, i), at, tall * px, i * 2.1, index=LITTLE, mirror=bool(i // 3 % 2))
    post = lamp.lamp_mesh()
    for col in LAMPS:
        at, px = on_lawn(col, 12)
        kit.stand(post, at, 74 * px * UP / 116, index=THING)
    at, px = on_lawn(*GAZEBO[:2])
    kit.stand(gazebo.gazebo_mesh(), at, GAZEBO[2] * px, math.radians(-90 - 360 * 5 / 8 - 22.5 + 22.5), index=PAVING)
