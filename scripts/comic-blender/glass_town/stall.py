"""The West Arch's free sunglasses: the stall that leans on its column, and
its counter seen close."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue, timber
from promenade.props import gilt, sunburst

from . import sunglasses

WIDE, DEEP, TOP = 0.92, 0.42, 0.44   # the counter: its width, its depth, how high it stands
STRIPES = 9


def planks():
    return [timber(c, "#8a5f38") for c in ("#c4915c", "#b98550", "#cc9c66")]


def boards(s, x0, x1, y, z0, z1, wide):
    """Upright planks side by side, no two quite the same."""
    n = round((x1 - x0) / wide)
    for i in range(n):
        w = (x1 - x0) / n
        s.use(planks()[(i * 5 + i // 3) % 3]).box((x0 + (i + 0.5) * w, y, (z0 + z1) / 2), (w - 0.006, 0.030, z1 - z0), 0.006)


def awning(s, z, up, out, wide):
    """Striped cloth from a rail out over the counter, its lip scalloped."""
    n, back, front = STRIPES, 0.16, -0.36
    cloth = [hue(c, second=d, mottle=0.06, grain=26, bump=0.12, worn=0, vary=0) for c, d in (("#ec9f8a", "#f4b29e"), ("#fff6e6", "#fffcf4"))]
    for i in range(n):
        a, b = i / n - 0.5, (i + 1) / n - 0.5
        s.use(cloth[i % 2])
        sag = lambda u: -0.030 * math.sin(math.pi * u)
        rows = [[((wide + out * u) * (a + (b - a) * v), back + (front - back) * u, z + up * (1 - u) + sag(u) + 0.006 * math.sin(math.pi * v)) for v in (0, 0.25, 0.5, 0.75, 1)] for u in [k / 8 for k in range(9)]]
        s.sheet(rows)
        x0, x1 = (wide + out) * a, (wide + out) * b
        r = (x1 - x0) / 2
        s.slab([(x1, z), (x0, z)] + [((x0 + x1) / 2 - r * math.cos(t), z - 0.02 - r * 0.95 * math.sin(t)) for t in [math.pi * k / 12 for k in range(13)]], front - 0.006, front + 0.006)
    s.use(timber("#b98550", "#8a5f38")).tube([(-(wide + out) / 2, front + 0.012, z + 0.004), ((wide + out) / 2, front + 0.012, z + 0.004)], 0.013, 8)


def stall(seed=1):
    s = Shape("sun-stall", seed)
    w, d = WIDE, DEEP
    boards(s, -w / 2, w / 2, -d / 2, 0, TOP - 0.03, 0.10)
    s.use(planks()[1]).box((0, 0, (TOP - 0.05) / 2), (w - 0.03, d - 0.05, TOP - 0.05), 0.006)
    s.use(planks()[2]).box((0, -0.01, TOP - 0.015), (w + 0.07, d + 0.10, 0.045), 0.010)
    for x in (-w / 2 + 0.02, w / 2 - 0.02):
        for y, z in ((-d / 2 + 0.03, 1.01), (d / 2, 1.13)):  # to just under the cloth
            s.use(planks()[0]).box((x, y, (TOP + z) / 2), (0.044, 0.044, z - TOP), 0.006)
    s.use(planks()[1]).box((0, d / 2, 0.76), (w - 0.04, 0.03, 0.62), 0.004)
    s.use(hue("#77ab8f", second="#8bbd9f", mottle=0.08, grain=34, bump=0.2, worn=0, vary=0)).box((0, d / 2 - 0.022, 0.76), (w - 0.14, 0.02, 0.56), 0.004)
    for j in range(3):
        for i in range(4):
            sunglasses.pair(s, (-0.27 + i * 0.18, d / 2 - 0.05, 0.60 + j * 0.150), 0.150, i + j * 3, (0, s.rnd.uniform(-0.07, 0.07), 0), arms=False)
    for i, x in enumerate((-0.36, -0.17)):
        sunglasses.pair(s, (x, -0.13, TOP + 0.045), 0.17, i * 2 + 1)
    sunglasses.basketful(s, (0.24, -0.08, TOP + 0.008), 0.28)
    awning(s, 0.955, 0.24, 0.13, w - 0.02)
    sunburst(s, 0, 0.13, 1.19, 0.15)
    return s.mesh()


def counter(width, deep):
    """The counter alone, seen from just over it: its top at 0."""
    s = Shape("counter", 3)
    n = 4
    for i in range(n):
        s.use(planks()[(i * 2) % 3]).box((0, -deep / 2 + (i + 0.5) * deep / n, -0.022), (width, deep / n - 0.004, 0.044), 0.006)
    s.use(planks()[0]).box((0, -deep / 2 - 0.012, -0.030), (width + 0.02, 0.05, 0.062), 0.012)
    boards(s, -width / 2 + 0.01, width / 2 - 0.01, -deep / 2 + 0.03, -0.6, -0.055, 0.115)
    for i, u in enumerate((-0.397, -0.274, -0.162, -0.044, 0.076, 0.307)):
        sunglasses.pair(s, (u * width, -deep * (0.10 + 0.12 * (i % 2)), 0.052), 0.175, (0, 1, 2, 4, 3, 6)[i] if i != 4 else 11, (0, 0, s.rnd.uniform(-0.12, 0.12)))
    sunglasses.basketful(s, (0.19 * width, 0.0, 0.0), 0.25, 3)
    return s.mesh()


def stand(mesh, at, k=1.0):
    return kit.stand(mesh, at, k, index=THING)
