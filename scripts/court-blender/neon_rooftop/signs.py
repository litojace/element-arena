"""The neon signs over the parapet: each one a picture, never a word, bent from
glass tubes on a dark board that stands on its own steel."""
import math

import courtkit  # noqa: F401
from kinds import FIRE
from kit import TAU

from . import palette as P
from .build import Built
from .lamps import BOLT, BOWL, MOON, PAW
from .roof import BACK

FOOT, BOARD = 40, 56      # where the legs and the board begin (drawn px)
DEEP = BACK - 24          # how far back they stand
SIZE = 1.3                # how large the pictures are


def arc(x, y, r, a, b, squash=1.0, n=40):
    return [(x + r * math.cos(a + (b - a) * i / n), y + r * squash * math.sin(a + (b - a) * i / n)) for i in range(n + 1)]


def rounded(points, n=5):
    """A closed line through these points without a corner."""
    ring = points[:-1]
    out = []
    for i in range(len(ring)):
        p, q, r, s = (ring[(i + k) % len(ring)] for k in (-1, 0, 1, 2))
        for t in (k / n for k in range(n)):
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p, q, r, s)))
    return [*out, out[0]]


def bowl():
    """Noodles, two sticks, and the steam."""
    return [
        (P.ROSE, [*arc(0, 26, 34, math.pi, TAU, 0.72), (-34, 26)]),
        (P.ROSE, [(-13, 0), (13, 0)]),
        (P.AMBER, [(-28, 31), (-20, 37), (-12, 31), (-4, 37), (4, 31), (12, 37), (20, 31), (28, 36)]),
        (P.CYAN, [(8, 40), (40, 62)]), (P.CYAN, [(15, 38), (46, 56)]),
        (P.CYAN, [(-20, 46), (-24, 52), (-18, 58), (-22, 66)]), (P.CYAN, [(-6, 46), (-10, 52), (-4, 58), (-8, 66)]),
    ]


def paw():
    pad = [(0, 34), (13, 28), (21, 16), (17, 5), (6, 6), (0, 8), (-6, 6), (-17, 5), (-21, 16), (-13, 28), (0, 34)]
    toes = [(P.AMBER, arc(x, y, 7.5, 0, TAU, 1.25)) for x, y in ((-28, 38), (-10, 51), (10, 51), (28, 38))]
    return [(P.AMBER, rounded(pad)), *toes]


def bolt():
    zig = [(8, 60), (-15, 28), (-1, 28), (-9, 2), (17, 37), (2, 37), (8, 60)]
    return [(P.AMBER, zig), (P.CYAN, arc(0, 31, 31, 0.35, TAU + 0.12))]


def moon():
    star = [(20 + r * math.cos(t), 42 + r * math.sin(t)) for i in range(11) for r, t in [((11 if i % 2 == 0 else 4.8), math.pi / 2 + i * TAU / 10)]]
    return [(P.CYAN, [*arc(-6, 31, 29, 0.95, TAU - 0.95), *arc(8, 31, 23.5, TAU - 1.45, 1.45)[::1], arc(-6, 31, 29, 0.95, TAU - 0.95)[0]]), (P.ROSE, star)]


SIGNS = (BOWL, bowl, 72), (PAW, paw, 60), (BOLT, bolt, 60), (MOON, moon, 60)


def sign(name, x, picture, half):
    s = Built(name)
    top = BOARD + 76 * SIZE
    s.use(P.steel(2))
    for side in (-1, 1):
        for y in (DEEP - 3, DEEP - 15):
            s.rod([(x + side * half * 0.72, y, FOOT - 60), (x + side * half * 0.72, y, BOARD + 4)], 1.5, 6)
        s.rod([(x + side * half * 0.72, DEEP - 3, FOOT), (x - side * half * 0.72, DEEP - 3, BOARD + 2)], 0.9, 5)
    s.use(P.plain("#232642", second="#2d3050", worn=0.1)).block(x - half, x + half, DEEP - 6, DEEP, BOARD, top, 0.02)
    s.use(P.steel(1))
    for x0, x1, low, high in ((-half - 2, half + 2, BOARD - 2, BOARD + 2), (-half - 2, half + 2, top - 2, top + 2), (-half - 2, -half + 2, BOARD, top), (half - 2, half + 2, BOARD, top)):
        s.block(x + x0, x + x1, DEEP - 7, DEEP + 2.5, low, high, 0.008)
    s.done()
    for k, (tone, line) in enumerate(picture()):
        t = Built(f"{name}-{k}")
        t.use(P.tube(tone)).rod([(x + u * SIZE, DEEP + 3, BOARD + 6 + v * SIZE) for u, v in line], 2.4, 8)
        t.done(FIRE)


def stand():
    for k, ((x, _), picture, half) in enumerate(SIGNS):
        sign(f"sign-{k}", x, picture, half)
