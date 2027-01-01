"""The colonnade north of it: two rows of columns, their beam of gilt suns, long
banners between them; hedge and cypresses behind."""
import math

import trailkit  # noqa: F401
import kit
from glass_town.green import CYPRESS_TALL
from glass_town.stone import pillar, polished
from kinds import THING
from kit import Shape, hue
from nature import hedge
from promenade import palette as P
from promenade.props import cypress, gilt

import promenade_plan as plan

from .views import COLUMNS, FRONT, LAWN, REAR, ROUND, TALL

U = plan.UNIT
CYPRESSES = (-4000, -3560, -3020, -2500, -1960, -1500, -960, -470, 60, 560, 1010, 1700, 3560, 3900, 4300, 4700)
CLOTHS, CLOTHS_LIT = ("#e58a74", "#a98ad8"), ("#eda08a", "#b89ce2")


def row(d):
    y, r = plan.at(0, d)[1], ROUND / U
    for i, x in enumerate(COLUMNS):
        pillar((x / U, y, LAWN), r, TALL / U, i + d, 16)


def beam():
    x0, x1 = (COLUMNS[0] - 100) / U, (COLUMNS[-1] + 92) / U
    y0, y1 = plan.at(0, FRONT)[1], plan.at(0, REAR)[1]
    s, mid, w = Shape("beam", 9), (x0 + x1) / 2, x1 - x0
    top = LAWN + TALL / U

    def course(up, high, out, stone):
        s.use(stone).box((mid, (y0 + y1) / 2, top + (up + high / 2) / U), (w + 2 * out / U, y1 - y0 + 0.36 + 2 * out / U, high / U), 0.008)

    course(0, 40, 0, polished(0))
    course(39, 9, 5, gilt())
    course(48, 54, 0, polished(1))
    course(102, 14, 8, polished(2))
    course(116, 30, 28, polished(2))
    course(145, 6, 34, gilt())
    face = y0 - 0.18
    s.use(gilt())
    for x in COLUMNS:
        for at, r in ((x, 19), (x + 220, 12)):
            if at / U < x1 - 0.08:
                s.ball((at / U, face - 0.005, top + 75 / U), r / U, (1, 0.45, 1), 3)
    x = x0
    s.use(polished(1))
    while x < x1:  # teeth under the cornice
        s.box((x + 0.03, face - 0.045, top + 108 / U), (0.047, 0.07, 13 / U), 0.003)
        x += 34 / U
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def banner(x, seed):
    """Its folds open toward the foot; two tails, a gilt hem and sun."""
    s, w, long = Shape("banner", seed), 84 / U, 330 / U
    y, top = plan.at(0, FRONT)[1] - 0.12, LAWN + TALL / U
    fold = lambda q, v: 0.040 * (0.35 + v) * math.sin(3.7 * q * 2 + seed + 1.2 * v)
    foot = lambda q: long * (1 - 0.17 * (1 - abs(q)))
    at = lambda q, v: (x / U + q * w + 0.02 * v * math.sin(seed), y + fold(q, v), top - v * foot(q))
    cloth = hue(CLOTHS[seed % 4 != 0], second=CLOTHS_LIT[seed % 4 != 0], mottle=0.08, bump=0.2, worn=0, vary=0)
    trim = hue("#e8b84e", second="#ffe39a", mottle=0.08, worn=0, vary=0)
    across, down = [-1 + i / 12 for i in range(25)], [j / 14 for j in range(15)]
    s.use(cloth).sheet([[at(q, v) for q in across] for v in down], both=True)
    front = lambda q, v: (at(q, v)[0], at(q, v)[1] - 0.008, at(q, v)[2])
    s.use(trim)
    for side in (-1, 1):
        s.tube([front(side * 0.97, v) for v in down], 0.014, 6)
    s.tube([front(q, 0.985) for q in across], 0.014, 6)
    cx, cz = x / U + 0.008 * math.sin(seed), top - 142 / U
    cy = min(at(q, 0.45)[1] for q in across) - 0.012
    s.use(gilt()).ball((cx, cy, cz), 22 / U, (1, 0.3, 1), 3)
    for i in range(12):
        a = math.tau * i / 12
        p = lambda r, t: (cx + r / U * math.cos(t), cy, cz + r / U * math.sin(t))
        s.add([p(27, a - 0.15), p(46, a), p(27, a + 0.15)], [(0, 1, 2), (2, 1, 0)])
    s.use(gilt()).tube([(x / U - w - 0.05, y, top - 0.012), (x / U + w + 0.05, y, top - 0.012)], 0.016, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def planting():
    for i, x in enumerate(CYPRESSES):
        px, py, _ = plan.at(x, 3500)
        kit.stand(cypress(False, i % 4), (px, py, LAWN), (560 + (i * 7 % 5) * 60) / U / CYPRESS_TALL, i, THING)
    y = plan.at(0, 3250)[1]
    for x0, x1 in ((-16, 1240 / U), (3100 / U, 16)):
        s = Shape("hedge", x0)
        hedge(s, P.HEDGE, x0, x1, y, y + 0.8, 176 / U)
        kit.stand(s.mesh(), (0, 0, LAWN), index=THING)


def stand():
    planting()
    row(REAR)
    row(FRONT)
    beam()
    for i, x in enumerate(COLUMNS[:-1]):   # the way in stays open
        if i % 2 == 0 and abs(x + 220) >= 220:
            banner(x + 220, i)
