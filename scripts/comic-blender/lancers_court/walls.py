"""The three walls it is sunk between, its steps, and the lawn they hold back."""
import trailkit  # noqa: F401
import kit
from glass_town.stone import polished, veined
from glass_town.urn import urn
from kinds import GRASS, LITTLE, THING
from kit import Shape, hue
from promenade.props import crystal_bird, gilt

import promenade_plan as plan

from .views import BACK, COLUMNS, DEEP, FRONT, HALF, LAWN, LIP, NEAR, REAR, STEPS

U = plan.UNIT
COURSES = ((0, 18, "rose", 26), (18, 62, "marble", 8), (62, 106, "marble", 4), (106, 124, "rose", 12))


def rose_stone():
    return veined("#dcae98", "#ecc8b4", "#9a6a5a", 0.4)


def wall(s, run, n):
    """Dressed in courses; `run(a, b, out, z0, z1)` sets one block."""
    for k, (z0, z1, what, out) in enumerate(COURSES):
        for i in range(n):
            a, b = (i + 0.5 * (k % 2)) / n, min(1, (i + 1 + 0.5 * (k % 2)) / n)
            s.use(rose_stone() if what == "rose" else polished((i + k) % 3))
            run(0 if i == 0 else a, b, out, z0, z1)
    s.use(gilt())
    run(0, 1, 16, 113, 118)
    s.use(polished(2))
    run(0, 1, 20, 124, DEEP + 4)


def walls():
    y0, y1, w = plan.at(0, NEAR)[1], plan.at(0, BACK)[1], HALF / U
    for side in (-1, 1):
        s = Shape("side-wall", side)

        def run(a, b, out, z0, z1):
            inner, outer = side * (w - out / U), side * (w + LIP / U)
            s.box(((inner + outer) / 2, y0 + (y1 - y0) * (a + b) / 2, (z0 + z1) / 2 / U), (abs(outer - inner), (y1 - y0) * (b - a) - 0.012, (z1 - z0) / U - 0.006), 0.008)

        wall(s, run, 14)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for side in (-1, 1):
        s = Shape("back-wall", side)
        inner = STEPS / U

        def run(a, b, out, z0, z1):
            x0, x1 = sorted((side * (inner + (w - inner) * a), side * (inner + (w - inner) * b)))
            s.box(((x0 + x1) / 2, y1 + 0.10 - out / U / 2, (z0 + z1) / 2 / U), (x1 - x0 - 0.012, 0.3 + out / U, (z1 - z0) / U - 0.006), 0.008)

        wall(s, run, 6)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def steps():
    s, n = Shape("steps", 4), 4
    for i in range(n):
        front, high = plan.at(0, BACK - 74 * (n - 1 - i))[1], (i + 1) * DEEP / n / U
        back = plan.at(0, BACK + 40)[1]
        s.use(polished(i)).box((0, (front + back) / 2, high / 2), (2 * STEPS / U, back - front, high), 0.010)
        s.use(gilt()).box((0, front - 0.002, high - 0.016), (2 * STEPS / U - 0.1, 0.008, 0.008), 0.002)
    for side in (-1, 1):
        x, y, _ = plan.at(side * (STEPS + 74), BACK - 190)
        high, back = (DEEP + 14) / U, plan.at(0, BACK)[1] + 0.05
        s.use(polished(1)).box((x, (y + back) / 2, high / 2), (150 / U, back - y, high), 0.014)
        s.use(rose_stone()).box((x, (y + back) / 2, 0.03), (172 / U, back - y + 0.05, 0.06), 0.010)
        s.use(gilt()).box((x, (y + back) / 2, high - 0.012), (160 / U, back - y + 0.02, 0.016), 0.004)
        kept = s.m.copy()
        from mathutils import Matrix
        s.m = kept @ Matrix.Translation((x, y + 0.26, high)) @ Matrix.Scale(1.5, 4)
        urn(s, 0, 0, 0)
        s.m = kept
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lawn():
    far, y0, y1 = plan.at(0, 3700)[1], plan.at(0, NEAR)[1], plan.at(0, BACK)[1]
    w, out = (HALF + LIP - 6) / U, 40
    green = [hue(c, second=t, mottle=0.18, grain=22, bump=0.6, worn=0, vary=0) for c, t in (("#7fae58", "#a6cc70"), ("#72a44e", "#97c264"))]
    s, stripe = Shape("lawn", 7), 230 / U
    k = int(out / stripe)
    for i in range(-k, k):
        a, b = i * stripe, (i + 1) * stripe
        s.use(green[i % 2])
        for x0, x1, d0 in ((max(a, -w), min(b, w), y1 + 0.2), (a, min(b, -w), y0), (max(a, w), b, y0)):
            if x1 > x0:
                s.sheet([[(x0, d0, LAWN), (x1, d0, LAWN)], [(x0, far, LAWN), (x1, far, LAWN)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)
    s, (x1, p0, _), p1 = Shape("path", 8), plan.at(COLUMNS[-1] + 190, FRONT - 150), plan.at(0, REAR + 130)[1]
    s.use(veined("#e6d8be", "#f4ead6", much=0.4)).sheet([[(-out, p0, LAWN + 0.004), (x1, p0, LAWN + 0.004)], [(-out, p1, LAWN + 0.004), (x1, p1, LAWN + 0.004)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def birds():
    for side in (-1, 1):
        for i, d in enumerate((1760, 1200)):
            x, y, _ = plan.at(side * (HALF + 160), d)
            kit.stand(crystal_bird(2 * i + (side > 0)), (x, y, LAWN), 1.0, 0, THING, mirror=side > 0)


def stand():
    lawn()
    walls()
    steps()
    birds()
