"""Round wood: logs to sit on, a pile for the fire, a stump with an axe in it."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

SQUASH = 0.65


def log(s, a, b, r, n=20, ends=True):
    """A log from a to b (x, y, up): bark round it, pale wood at its two ends."""
    a, b = np.array(at(*a)), np.array(at(*b))
    way = (b - a) / np.linalg.norm(b - a)
    side = np.cross(way, (0, 0, 1.0) if abs(way[2]) < 0.9 else (0, 1.0, 0))
    side /= np.linalg.norm(side)
    over = np.cross(side, way)
    def ring(at_, k):
        return [tuple(at_ + k * r / 100 * (math.cos(t) * side + math.sin(t) * over)) for t in (i * 2 * math.pi / n for i in range(n))]
    s.use(P.bark())
    rings = [ring(a + way * (b - a).dot(way) * t, 1 + 0.035 * math.sin(9 * t + r)) for t in np.linspace(0, 1, 9)]
    s.add([p for one in rings for p in one], [(k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n) for k in range(8) for i in range(n)])
    if not ends:
        return
    for spot, out, turn in ((a, -way, 1), (b, way, -1)):
        for tone, k, far in ((True, 0.90, 0.004), (False, 0.60, 0.008), (True, 0.54, 0.011), (False, 0.24, 0.014), (True, 0.18, 0.017)):
            s.use(P.wood(tone)).add(ring(spot + out * far, k), [tuple(range(n))[::turn]])
        s.use(P.bark()).add([*ring(spot, 1), *ring(spot + out * 0.002, 0.90)], [(i, (i + 1) % n, n + (i + 1) % n, n + i)[::turn] for i in range(n)])


def bench(k, x, y, half, r, turn):
    """A log on two short ones that keep it from rolling."""
    s = Built(f"log-{k}")
    c, d = math.cos(math.radians(turn)), math.sin(math.radians(turn)) * SQUASH
    foot = plan.SHELF["low"] + 4
    for t in (-0.62, 0.62):
        mx, my = x + t * half * c, y + t * half * d
        log(s, (mx - d * 46, my + c * 46 * SQUASH, foot + 7), (mx + d * 46, my - c * 46 * SQUASH, foot + 7), 10, 14)
    log(s, (x - half * c, y - half * d, foot + 12 + r * 0.76), (x + half * c, y + half * d, foot + 12 + r * 0.76), r, 26)
    s.done()


def pile(x, y):
    """Split for the fire and stacked between two stakes, its ends toward us."""
    s = Built("woodpile")
    r, foot = 13.5, plan.SHELF["low"] + 3
    for row, many in enumerate((7, 6, 7, 6)):
        for k in range(many):
            mx, up = x + (k - (many - 1) / 2) * 2.04 * r, foot + r * 0.76 * (1 + 1.76 * row)
            log(s, (mx, y - 40, up), (mx, y + 3 * math.sin(5 * k + row), up), r * (0.97 + 0.05 * math.sin(3 * k + 2 * row)), 16)
    s.use(P.wood())
    for side in (-1, 1):
        s.rod([(x + side * 7.9 * r, y - 14, foot - 8), (x + side * 7.9 * r, y - 14, foot + 92)], 5, 10)
    s.done()


def stump(x, y):
    s = Built("stump")
    foot = plan.SHELF["low"]
    log(s, (x, y, foot - 6), (x, y, foot + 44), 42, 30)
    # The axe stands in its top, the handle up toward the left.
    top = foot + 44
    s.use(P.iron()).solid([(x + 2, y + 3, top - 5), (x + 15, y + 3, top - 4), (x + 12, y + 3, top + 24), (x - 1, y + 3, top + 24)], [(x + 2, y - 3, top - 5), (x + 15, y - 3, top - 4), (x + 12, y - 3, top + 24), (x - 1, y - 3, top + 24)])
    s.use(P.wood(True)).rod([(x + 14, y, top + 15), (x - 20, y + 2, top + 30), (x - 52, y + 5, top + 54)], 4.4, 10)
    s.done()


def split(x, y, turn, r=17, half=24):
    """A quarter of a log: bark on its round side, pale wood where it broke."""
    s, foot = Built("split"), plan.SHELF["low"] + 4
    c, d = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    arc = [(r * (0.5 - math.cos(t)), 1.3 * r * math.sin(t)) for t in np.linspace(0, math.pi / 2, 7)]
    rim = [(0.5 * r, 0.0), *arc]
    def end(along):
        return [(x + along * c - a * d, y + (along * d + a * c) * SQUASH, foot + up) for a, up in rim]
    near, far = end(half), end(-half)
    n = len(rim)
    for k in range(n):
        m = (k + 1) % n
        s.use(P.bark() if 1 <= k < n - 1 else P.wood(True))
        s.add([at(*p) for p in (near[k], far[k], far[m], near[m])], [(0, 1, 2, 3)])
    for one in (near, far):
        s.use(P.wood(True)).face(one if one is near else one[::-1])
    s.done()


def chips(x, y):
    """What flew off the block: thin pale flakes, thickest close to it."""
    r, s, foot = np.random.default_rng(6), Built("chips"), plan.SHELF["low"] + 5
    for k in range(34):
        a, far = r.uniform(0, 2 * math.pi), 46 + 52 * r.random() ** 1.8
        cx, cy, b, long = x + far * math.cos(a), y + 12 + far * SQUASH * math.sin(a), r.uniform(0, math.pi), r.uniform(4, 9)
        u, v = (long * math.cos(b), long * SQUASH * math.sin(b)), (-2.6 * math.sin(b), 2.6 * SQUASH * math.cos(b))
        lift = r.uniform(1, 4)
        quad = [(cx - u[0] - v[0], cy - u[1] - v[1], foot), (cx - u[0] + v[0], cy - u[1] + v[1], foot), (cx + u[0] + v[0], cy + u[1] + v[1], foot + lift), (cx + u[0] - v[0], cy + u[1] - v[1], foot + lift)]
        s.use(P.wood(True)).face(quad)
    s.done()


def unsplit(x, y):
    """Three logs still whole, two under one, their ends toward us."""
    s, r, foot = Built("unsplit"), 20, plan.SHELF["low"] + 3
    for dx, row, out in ((-1, 0, 2), (1, 0, -3), (0.05, 1, 4)):
        up = foot + r * 0.76 * (1 + 1.74 * row)
        log(s, (x + dx * 1.02 * r, y - 52, up), (x + dx * 1.02 * r, y + out, up), r * (1 - 0.05 * row), 20)
    s.done()


def build():
    for k, one in enumerate(plan.LOGS):
        bench(k, *one)
    pile(*plan.WOODPILE)
    stump(*plan.STUMP)
    chips(*plan.STUMP)
    for one in plan.SPLIT:
        split(*one)
    unsplit(*plan.UNSPLIT)
