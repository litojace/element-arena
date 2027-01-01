"""The wishing fountain's stonework: the basin, and the two bowls on their
pillars. The live water is drawn on ellipses this has to keep
(plaza-fountain-art.ts waterOf, plaza-fountain-basin.ts)."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import place
from kinds import THING, WATER
from kit import Shape
from noise import mix, rgb, smooth, to_linear

from . import palette as P
from .stones import lay
from .turned import turned

COPING = 28       # stones round the rim
SHALLOW, DEEP = "#8fe3ea", "#2f97bf"


def marble():
    return [kit.hue(c, second="#cdbfa4", mottle=0.07, grain=8, bump=0.12, worn=0.3, vary=0) for c in P.MARBLE]


def pool(rx, ry, at, up):
    """Still water: pale where it is stirred in the middle, deep at the wall."""
    k, a = np.meshgrid(np.linspace(0.001, 1, 40), np.linspace(0, math.tau, 129), indexing="ij")
    points = np.stack(place(at[0] + rx * k * np.cos(a), at[1] + ry * k * np.sin(a), np.full(k.shape, float(up))), -1).reshape(-1, 3)
    i = np.arange(k.size).reshape(k.shape)
    faces = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    color = to_linear(mix(rgb(SHALLOW), rgb(DEEP), smooth(0.1, 1.05, k)))
    return kit.stand(kit.raw_mesh("pool", points, faces, kit.tinted("pool", rough=0.3), color.reshape(-1, 3)), (0, 0, 0), index=WATER)


def basin(key):
    """`fountain-basin:<rx>:<ry>:<wall>`: the rim's middle is the anchor, the
    wall's foot `wall` px below it."""
    rx, ry, wall = (int(v) for v in key.split(":")[1:])
    at, stones, r = (0, wall), marble(), np.random.default_rng(81)
    s = Shape("basin")
    pick = lambda: s.use(stones[int(r.integers(3))])
    oval = lambda grow, a: np.stack([(rx + grow) * np.cos(a), wall + (ry + grow * ry / rx) * np.sin(a)], -1)
    # A plinth, two courses of dressed stone, breaking joints, and the coping.
    turned(pick(), [(rx - 2, ry - 1.5, 0), (rx + 3, ry + 2, 0), (rx + 3, ry + 2, 3), (rx + 1, ry + 0.6, 4.4), (rx - 6, ry - 4, 4.4)], at)
    for course, (low, high) in enumerate(((4, 11.5), (11.5, 19))):
        n = 34
        for i in range(n):
            a = np.linspace((i + 0.5 * course) / n, (i + 1 + 0.5 * course) / n, 5) * math.tau
            a = a + np.array([0.004, 0, 0, 0, -0.004])
            row = lambda grow, up: list(zip(*place(*oval(grow, a).T, np.full(5, up))))
            pick().sheet([row(-6, low + 0.5), row(-1.6, low + 0.5), row(-0.4, low + 1.4), row(-0.4, high - 1.2), row(-1.6, high - 0.3), row(-6, high - 0.3)], smooth=False)
    s.use(kit.hue("#a3936f", worn=0, vary=0))
    turned(s, [(rx - 1.5, ry - 1.0, 3), (rx - 1.5, ry - 1.0, 20)], at)
    for i in range(COPING):
        a = np.linspace(i / COPING, (i + 1) / COPING, 6) * math.tau
        a = a + np.array([0.003, 0, 0, 0, 0, -0.003])
        ring = np.concatenate([oval(1.5, a), oval(-15, a)[::-1]])
        lay(pick(), ring, wall + 0.6, edge=2.2, worn=1.3, deep=5.5)
    # The wall's inside, wet and dark at the waterline.
    turned(s.use(kit.hue("#8fb0a8", mottle=0.08, worn=0, vary=0)), [(rx - 14.6, ry - 10.6, wall - 9), (rx - 14.6, ry - 10.6, wall - 0.6)], at)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    pool(rx - 12, ry - 8, at, wall - 8)


def tiers(_key):
    """Two bowls: the lip of each at the height, and as wide, as the water
    that is drawn in it."""
    stones = marble()
    s = Shape("tiers").use(stones[0])
    flat = 0.62
    post = lambda r0, r1, low, high: turned(s, [(r, r * flat, up) for r, up in ((r0 + 5, low), (r0 + 5, low + 2.6), (r0 + 2, low + 4.6), (r0, low + 6), (r1, high - 8), (r1 + 2.5, high - 5), (r1 + 4, high))], n=64, flutes=(12, 0.13, low + 6, high - 8))
    post(13, 10.5, 0, 42)
    post(8.5, 6.5, 54, 99)
    for by, rx, ry, deep in ((56, 64, 30, 18), (108, 34, 16, 10)):
        k = ry / rx
        s.use(stones[2])
        turned(s, [(r, r * k * (1 if r > rx * 0.5 else 1.15), up) for r, up in ((rx * 0.16, by - deep), (rx * 0.42, by - deep * 0.92), (rx * 0.72, by - deep * 0.62), (rx * 0.92, by - deep * 0.26), (rx * 0.965, by - 3))],
               n=192, flutes=(24, 0.045, by - deep * 0.95, by - deep * 0.2))
        turned(s, [(rx * 0.95, ry * 0.95, by - 3.6), (rx, ry, by - 2.6), (rx, ry, by - 0.4), (rx - 1.4, ry - 0.8, by + 0.6), (rx - 5, ry - 3.2, by + 0.4), (rx - 6.4, ry - 4.1, by - 1.4)], n=128)
        pool(rx - 6.2, ry - 4.0, (0, 0), by - 0.9)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
