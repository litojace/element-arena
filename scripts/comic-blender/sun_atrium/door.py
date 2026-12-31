"""The edge of its bronze door, close on the left (sun-atrium-door)."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from promenade.props import gilt

from promenade_hours import ATRIUM_DOOR

from .views import PANEL

AWAY = 3.4
K = AWAY / PANEL.focal
EDGE, RIM = 776, 56                      # where it ends, how wide its gilt edge is
PANELS = ((34, 290), (329, 585), (624, 880))


def bronze(col="#a26a38"):
    return hue(col, second="#c48a50", rough=0.38, mottle=0.16, worn=0.5, vary=0)


def sun(s, x, y, z, r):
    s.use(gilt()).ball((x, y, z), 0.42 * r, (1, 0.35, 1), 4)
    for i in range(12):
        a, half, long = math.tau * i / 12, 0.12, 1.0 if i % 2 else 0.86
        ring = lambda q, t: (x + q * r * math.cos(t), z + q * r * math.sin(t))
        (x0, z0), (x1, z1), (x2, z2) = ring(0.47, a - half * 1.7), ring(0.47, a + half * 1.7), ring(long, a)
        mx, mz = ring(0.56, a)
        s.add([(x0, y, z0), (x1, y, z1), (x2, y, z2), (mx, y - 0.05 * r, mz)], [(0, 3, 2), (3, 1, 2), (0, 1, 3)])


def build(camera, look_only=False):
    s = Shape("near-door", 2)
    x, z = (lambda u: (u - 1800) * K), (lambda row: PANEL.eye + (PANEL.horizon - row) * K)
    left, right = 180, EDGE - RIM
    s.use(bronze()).box(((x(left) + x(right)) / 2, AWAY + 0.05, z(450)), (x(right) - x(left), 0.10, 1100 * K), 0.004)
    for r0, r1 in PANELS:
        u0, u1 = 352, 692
        for grow, out, col in ((0, 0.016, "#8a5a30"), (-15, 0.004, "#b87c44")):
            s.use(bronze(col)).box(((x(u0) + x(u1)) / 2, AWAY - out / 2, (z(r0) + z(r1)) / 2), ((u1 - u0 + 2 * grow) * K, out, (r1 - r0 + 2 * grow) * K), 0.004)
        s.use(bronze("#7c4f2a"))
        for a, b in (((u0, r0), (u1, r0)), ((u1, r0), (u1, r1)), ((u1, r1), (u0, r1)), ((u0, r1), (u0, r0))):
            s.tube([(x(a[0]), AWAY - 0.014, z(a[1])), (x(b[0]), AWAY - 0.014, z(b[1]))], 7 * K, 10)
        sun(s, x(522), AWAY - 0.018, z((r0 + r1) / 2), 68 * K)
    s.use(gilt()).tube([(x(EDGE - RIM / 2), AWAY + 0.02, z(-90)), (x(EDGE - RIM / 2), AWAY + 0.02, z(990))], RIM / 2 * K, 32)
    s.use(bronze("#7c4f2a"))
    for row in range(-50, 960, 110):
        s.ball((x(EDGE - RIM / 2), AWAY + 0.02 - RIM / 2 * K, z(row)), 9 * K, (1, 0.5, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    ATRIUM_DOOR.light()
    return camera
