"""Up on a pillow roof of the port (heights-roof): its crown, a neighbor's
chimney in a nightcap close by, and the street far down behind. Numbers from
scenery/paint/heights-roof.ts."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from floating_stones import stone, things, timber
from floating_stones.stone import Stone
from heights import palette as P
from heights.pillows import cloth
from heights_hours import EVENING
from kinds import THING
from kit import Shape, hue
from things import gold

STREET = Stone(943, 806, 330, 40, 150, 91)
ACROSS = Stone(2653, 640, 210, 24, 110, 95)
CROWN = (1795, 752, 2.2, 0.41, 0.34, (P.SKY, P.CREAM))  # its middle, its top's row, how far, half its width, how high
NEIGHBOR = (2358, 838, 2.75, 0.34, 0.26, (P.BUTTER, "#f9e2ae"))
CHIMNEY = (2328, 872, 104, 230)
GORES = 20


def striped(s, r, h, cloths):
    """A pillow roof of two cloths, gore by gore, gathered by gold cords."""
    def at(q, t):
        puff = abs(math.sin(q * GORES / 2)) ** 0.7
        k = r * math.cos(t) ** 0.72 * (1 - 0.030 * (1 - puff))
        return k * math.cos(q), k * math.sin(q), h * math.sin(t) ** 0.95 * (1 - 0.018 * (1 - puff)) - 0.05 * h * math.exp(-((math.cos(t) / 0.10) ** 2))
    ups = np.linspace(0, math.pi / 2, 40)
    for g in range(GORES):
        around = np.linspace(g, g + 1, 12) * math.tau / GORES
        s.use(cloth(cloths[g % 2])).sheet([[at(q, t) for q in around] for t in ups])
        s.use(gold()).tube([at(around[0], t) for t in ups[:-1]], 0.0022, 6)
    s.ball((0, 0, 0.955 * h), 0.020, (1, 1, 0.5), 3)


def roofs(camera):
    for unit, row, away, r, h, cloths in (CROWN, NEIGHBOR):
        x, y = camera.spot(unit, away)
        s = Shape("roof", unit)
        striped(s, r, h, cloths)
        kit.stand(s.mesh(), (x, y, camera.eye - (row - camera.horizon) * away / camera.focal - 0.94 * h), 1, 0.16, THING)


def chimney(camera):
    unit, foot, wide, tall = CHIMNEY
    away = NEIGHBOR[2] - 0.10
    k = away / camera.focal
    s, r, h = Shape("chimney", 5), wide / 2 * k, tall * k
    s.use(hue(P.PLASTER, second=P.PLASTER_LIT, mottle=0.12, bump=0.25, worn=0.35, vary=0.02))
    s.lathe([(1.22 * r, -0.35 * h), (1.16 * r, 0), (1.04 * r, 0.5 * h), (r, h)], 48)
    stones = [hue(c, second=P.ROCK_LIT, mottle=0.2, worn=0.4, vary=0.04) for c in ("#b3a2c0", "#a08fb4", "#c2b2c8")]
    for i, (u, v, a, b) in enumerate(((-0.5, 0.10, 0.17, 0.10), (0.05, 0.06, 0.15, 0.09), (-0.22, 0.24, 0.14, 0.085), (0.46, 0.16, 0.12, 0.08), (0.52, 0.56, 0.13, 0.08), (0.24, 0.67, 0.11, 0.075))):
        out = r * (1.15 - 0.15 * v)
        s.use(stones[i % 3]).ball((out * math.sin(u), -out * math.cos(u), v * h), a * wide * k, (1, 0.28, b / a), 3, 0.10)
    s.use(hue("#c4b4ca", second=P.PLASTER_LIT, mottle=0.2, worn=0.4)).lathe([(0.9 * r, h - 0.02 * h), (1.26 * r, h), (1.30 * r, h + 0.055 * h), (1.22 * r, h + 0.11 * h), (0.8 * r, h + 0.11 * h)], 48)
    nightcap(s, 1.14 * r, 1.10 * h)
    x, y = camera.spot(unit, away)
    kit.stand(s.mesh(), (x, y, camera.eye - (foot - camera.horizon) * k), 1, 0, THING)


def nightcap(s, r, z):
    """Pulled down over the pot: a fleece band, a cap that flops to the right."""
    line = ((0, 0.0, 1.05), (0.02, 0.7, 1.00), (0.10, 1.25, 0.86), (0.34, 1.70, 0.66), (0.78, 1.92, 0.48), (1.30, 1.80, 0.34), (1.72, 1.42, 0.22), (1.90, 1.02, 0.12))
    s.use(cloth(P.PLUM)).tube([(a * r, 0, z + b * r) for a, b, _ in line], [c * r for *_, c in line], 40)
    s.use(cloth(P.CREAM)).lathe([(1.0 * r, -0.10 * r), (1.20 * r, -0.04 * r), (1.28 * r, 0.18 * r), (1.20 * r, 0.40 * r), (0.98 * r, 0.46 * r)], 48, (0, 0, z))
    s.ball((1.92 * r, 0, z + 0.80 * r), 0.30 * r, n=4)


def streets(camera, look_only):
    for st, homes, tree in ((ACROSS, ((2581, 636, 105, P.MINT, 35, P.CREAM, False), (2743, 640, 115, P.LILAC, 36, None, False)), 84), (STREET, ((886, 796, 188, P.ROSE, 33, None, False),), 132)):
        stone.lay(camera, st)
        clear = stone.flags(camera, st, ((-0.9, 0.4), (0.0, 0.5), (0.92, 0.2)), 0.6 * st.ry * st.scale(camera, 0.4) * 1.6, st.seed)
        stone.meadow(camera, st, 1500 if look_only else 16_000, keep=clear)
        things.tree(camera, st.seen(0.42, -0.2), tree, 8)
        for unit, row, tall, colour, seed, dots, cap in homes:
            things.house(camera, (unit, row), tall, colour, seed, dots, cap)


def pier(camera):
    """The street's own small dock, out from its right end."""
    (x0, row), x1 = STREET.seen(0.86, 0.35), 1392
    y0 = camera.away_at(row)
    y1 = camera.away_at(row - 26)
    a, b = camera.spot(x0, y0)[0], camera.spot(x1, y0)[0]
    timber.boards(a, b, y0, y1, 0.02, 0.075, 91, 0.025)
    timber.piles(a, b, y0, y1, 0.0, (a + 0.35 * (b - a), b - 0.05), 0.045, -0.9, 92)
    timber.mooring([(a + t * (b - a), y1 - 0.05, 0.02) for t in (0.45, 0.93)], 0.17, 0.03, 6)
    things.lamp(camera, (x0 + 26, row - 20), 118)


def build(camera, look_only=False):
    streets(camera, look_only)
    pier(camera)
    roofs(camera)
    chimney(camera)
    for i, (x, row, size) in enumerate(((1330, 940, 60), (1180, 926, 44), (760, 950, 90))):
        things.cotton(camera, x, row, size, 4.8, 850 + i)
    stone.cloud_light()
    EVENING.light()
    return camera
