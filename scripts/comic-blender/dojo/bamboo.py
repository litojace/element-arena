"""Bamboo: living stems with their joints and hanging leaves, and the fence
split from it."""
import math

import trailkit  # noqa: F401
import kit
from glass_town.potted import sunlit
from kinds import THING
from kit import Shape, hue
from mathutils import Vector

from .views import FENCE, garden

LEAVES = ("#5b8f4a", "#8fb85c", "#b6d27a", "#b9a05a")   # the last has faced the Glare for weeks


def green(n=0):
    return hue(("#6f9f4c", "#86ae58", "#9aba66")[n % 3], second="#c2d488", mottle=0.16, grain=12, bump=0.06, rough=0.42, worn=0, vary=0.03)


def split(n=0):
    """Cut bamboo, tanned by the sun."""
    return hue(("#dcb878", "#cfa764", "#e4c68c", "#c2a560")[n % 4], second="#a9814a", mottle=0.18, grain=16, bump=0.12, rough=0.5, worn=0.15, vary=0.02)


def leaf(s, root, way, long):
    """A lance that hangs, folded along its middle."""
    side = way.cross(Vector((0.2, -1, 0.1))).normalized() * long * 0.085
    at = lambda u: root + way * long * u + Vector((0, 0, -0.16 * long * u * u))
    s.sheet([[tuple(at(u) - side * w), tuple(at(u) + Vector((0, 0.10 * long * w * 0.3, 0))), tuple(at(u) + side * w)] for u, w in ((0, 0.10), (0.22, 0.86), (0.45, 1.0), (0.75, 0.55), (1.0, 0.02))], both=False)


def spray(s, root, turn, long, greens):
    """A twig off a joint, its leaves in a fan."""
    r = s.rnd
    out = Vector((math.cos(turn), 0.5 * math.sin(turn), 0))
    at = lambda u: Vector(root) + out * long * u + Vector((0, 0, long * (0.55 * u - 0.42 * u * u)))
    s.use(green(1)).tube([tuple(at(i / 6)) for i in range(7)], [0.012 - 0.0014 * i for i in range(7)], 5)
    for i in range(11):
        u = 0.30 + 0.70 * i / 10
        down = (out * r.uniform(0.15, 0.95) + Vector((0, r.uniform(-0.5, 0.3), -r.uniform(0.35, 1.0)))).normalized()
        s.use(greens[min(3, int(r.random() ** 1.3 * 4))])
        leaf(s, at(u), down, long * r.uniform(0.44, 0.72))


def culm(unit, foot, top, thick, lean, seed):
    """One stem, up out of the picture: long joints, a ring and a bloom at each."""
    x, y, k = garden(unit, foot)
    s = Shape("culm", seed)
    r = s.rnd
    z0, high = -0.12, (foot - top) * k
    at = lambda u: (x + lean * k * u ** 1.8, y, z0 + high * u)
    half = lambda u: thick / 2 * k * (1 - 0.3 * u)
    joints, z, i = [0.0], thick * 1.4 * k, 0
    while z < high:
        joints.append(z / high)
        z += thick * k * (2.7 + min(2.2, i * 0.45) + 0.5 * r.random())
        i += 1
    joints.append(1.04)
    for i, (a, b) in enumerate(zip(joints, joints[1:])):
        s.use(green(i + seed))
        us = [a + (b - a) * j / 5 for j in range(6)]
        s.tube([at(u) for u in us], [half(u) * (1.07 if j in (0, 5) else 1.0) for j, u in enumerate(us)], 18)
        s.use(hue("#dfe6bc", second="#b9cc8c", worn=0, vary=0)).tube([at(b - 0.0015), at(b + 0.0035)], half(b) * 1.13, 18)
    greens = [sunlit(hue(c, worn=0, mottle=0.12, bump=0.03, glow=0.05, vary=0.03)) for c in LEAVES]
    for i, u in enumerate(joints[1:-1]):
        if u * high > 1.25 and r.random() < 0.85:
            for side in (0, math.pi):
                if r.random() < 0.66:
                    spray(s, at(u), side + r.uniform(-0.6, 0.6), r.uniform(0.55, 0.95), greens)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def fence(x0=-60, x1=3660, wide=17):
    """Strips side by side with joints at heights of their own, bound between
    three poles with black cord."""
    _, y, k = garden(0, FENCE["foot"])
    tall, z0 = (FENCE["foot"] - FENCE["top"]) * k, -0.12
    s = Shape("bamboo-fence", 4)
    r = s.rnd
    for i in range(int((x1 - x0) / wide)):
        x = (x0 + (i + 0.5) * wide - 1800) * k
        s.use(split(r.randrange(4)))
        top, half = tall * r.uniform(0.985, 1.0), wide / 2 * k
        s.tube([(x, y, z0), (x, y, z0 + top)], half, 10)
        z = r.uniform(0.1, 0.5)
        while z < top - 0.05:
            s.tube([(x, y, z0 + z), (x, y, z0 + z + 0.018)], half * 1.10, 10)
            z += r.uniform(0.44, 0.58)
    left, right = (x0 - 1800) * k, (x1 - 1800) * k
    poles = ((tall - 2 * k, 13 * k, 0.0), (tall - 38 * k, 9 * k, -14 * k), (tall / 2 - 10 * k, 9 * k, -14 * k))
    for n, (z, thick, near) in enumerate(poles):
        a = left
        while a < right:                     # a pole is as long as a stem grows
            b = min(right, a + 5.2)
            s.use(split(n))
            s.tube([(a, y + near, z0 + z), (b, y + near, z0 + z)], thick, 14)
            for j in range(1, 9):
                s.tube([(a + (b - a) * j / 9 - 0.01, y + near, z0 + z), (a + (b - a) * j / 9 + 0.01, y + near, z0 + z)], thick * 1.10, 14)
            a = b
    s.use(hue("#3a2c26", second="#5a463a", worn=0, vary=0))
    for i in range(int((x1 - x0) / 136) + 1):
        x = (x0 + 60 + 136 * i - 1800) * k
        for z, thick, near in poles[1:]:
            for lean in (-1, 1):
                s.tube([(x - lean * 7 * k, y + near - 0.2 * thick, z0 + z - thick * 1.12), (x, y + near - thick * 1.25, z0 + z), (x + lean * 7 * k, y + near - 0.2 * thick, z0 + z + thick * 1.12)], 2.3 * k, 6)
            s.ball((x, y + near - thick * 1.30, z0 + z), 4.6 * k, n=2)
            for side in (-1, 1):
                s.tube([(x, y + near - thick * 1.35, z0 + z), (x + side * 5 * k, y + near - thick * 1.4, z0 + z - 16 * k)], [1.9 * k, 1.1 * k], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
