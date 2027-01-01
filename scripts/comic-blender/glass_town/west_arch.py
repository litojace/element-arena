"""The West Arch, the town's gate, with the wall it stands in and the hills
behind: where the road ends, looking west."""
import math

import trailkit  # noqa: F401
import kit
import marblework
from kinds import LITTLE, THING
from kit import Shape, hue
from promenade.props import gilt, sunburst

import promenade_plan as plan

from .stone import polished

FAR = plan.at(0, plan.END + 260)[1]   # how far off it stands
K = 0.62 * FAR / plan.FOCAL           # one of its own units, there
SPAN, PIER, SPRING, TOP = 170, 130, 250, 510


def gate():
    s = Shape("west-arch")
    outer, z = SPAN + PIER, lambda v: v * K
    half = [(SPAN * math.cos(a), SPRING + SPAN * math.sin(a)) for a in [math.pi * i / 28 for i in range(29)]]
    s.use(polished(0))
    for a, b in zip(half, half[1:]):  # the wall over the opening, strip by strip
        s.slab([(z(b[0]), z(b[1])), (z(a[0]), z(a[1])), (z(a[0]), z(TOP)), (z(b[0]), z(TOP))], 0, z(150))
    for side in (-1, 1):
        x = side * (SPAN + PIER / 2)
        s.use(polished(0)).box((z(x), z(75), z(TOP / 2)), (z(PIER), z(150), z(TOP)), 0.02)
        marblework.column(s, z(x), -z(26), 0, z(24), z(SPRING - 6), polished)
        s.use(polished(1)).box((z(side * (outer + 150)), z(75), z(150)), (z(320), z(90), z(300)), 0.02)
        s.use(gilt()).box((z(side * (outer + 150)), z(75), z(304)), (z(330), z(100), z(10)), 0.01)
    for i in range(15):  # its wedge stones, the key one gilt
        a, b = math.pi * (i + 0.06) / 15, math.pi * (i + 0.94) / 15
        s.use(gilt() if i == 7 else polished(i % 3)).slab([(z(r * math.cos(t)), z(SPRING + r * math.sin(t))) for r, t in ((SPAN, a), (SPAN + 46, a), (SPAN + 46, b), (SPAN, b))], -z(10), z(4))
    s.use(polished(2)).box((0, z(70), z(TOP + 14)), (z(2 * outer + 44), z(190), z(30)), 0.02)
    s.use(gilt()).box((0, z(66), z(TOP - 8)), (z(2 * outer + 14), z(166), z(9)), 0.01)
    foot, up = TOP + 29, 122  # its gable, a sun in it
    s.use(polished(0)).slab([(-z(outer), z(foot)), (z(outer), z(foot)), (0, z(foot + up))], -z(8), z(150))
    for side in (-1, 1):
        s.use(polished(2)).tube([(z(side * (outer + 14)), -z(14), z(foot + 4)), (0, -z(14), z(foot + up + 6))], z(9), 8)
        s.use(gilt()).ball((z(side * (outer + 4)), z(4), z(foot + 24)), z(17), n=3)
    sunburst(s, 0, -z(14), z(foot + 18), z(62))
    s.use(gilt()).ball((0, -z(4), z(foot + up + 24)), z(16), n=3)
    kit.stand(s.mesh(), (0, FAR, 0), index=THING)


def hills(tones):
    """Two lines of them, far then near, each on its own sheet of air."""
    for n, (col, base, amp, back) in enumerate(((tones[0], 12, 24, 320), (tones[1], 2, 12, 220))):
        k = back / plan.FOCAL
        s = Shape("hills", n).use(hue(col, second=col, mottle=0.05, worn=0, vary=0))
        top = lambda x: (base + amp * math.sin(x / 210 + n * 2) + amp * 0.5 * math.sin(x / 73 + n) + amp * 0.25 * math.sin(x / 31 + n * 3)) * k + 0.65
        s.sheet([[(x * k, back, -20) for x in range(-2300, 2300, 12)], [(x * k, back, top(x)) for x in range(-2300, 2300, 12)]])
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def lawn(col, second):
    s = Shape("beyond").use(hue(col, second=second, mottle=0.1, worn=0, vary=0))
    s.sheet([[(-400, FAR - 6, -0.1), (400, FAR - 6, -0.1)], [(-400, 215, -0.1), (400, 215, -0.1)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)

