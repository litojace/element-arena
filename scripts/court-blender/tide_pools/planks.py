"""What was laid over the damp for feet to walk on: two short boardwalks and a
line of flat stones. All of it lies level with the turf: nobody trips."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE

from game_view import place

from . import palette as P
from .land import BOARDWALKS, F, from_pond, trail

BOARD, HALF = 12.5, 27.0   # a plank's width, and half its length, in px
STONES = 398, 1206, 47     # the stones' stretch of the trail, and their step


def _way(x):
    """Which way the trail runs at x, in units."""
    a, b = (np.array(place(v, trail(v))[:2], float) for v in (x - 4, x + 4))
    return math.atan2(*(b - a)[::-1])


def boardwalk(name, x0, x1, seed):
    s = kit.Shape(name, seed)
    r = s.rnd
    tones = [kit.timber(c, P.PLANKS[2], worn=0.45, moss=P.MOSS, mossy=0.12) for c in P.PLANKS]
    x, n = float(x0), 0
    ends = {-1: [], 1: []}
    while x < x1:
        turn = _way(x)
        cx, cy, _ = (float(v) for v in place(x, trail(x)))
        long = (HALF * 2 + r.uniform(-5, 4)) / 100
        shift = r.uniform(-0.02, 0.02)
        nx, ny = -math.sin(turn), math.cos(turn)
        s.use(tones[r.randrange(3)]).box((cx + nx * shift, cy + ny * shift, 0.030 + r.uniform(-0.005, 0.006)), ((BOARD - 0.9) / 100, long, 0.045), 0.008, (r.uniform(-0.015, 0.015), r.uniform(-0.03, 0.03), turn + r.uniform(-0.035, 0.035)))
        for side in (-1, 1):
            ends[side].append((cx + nx * side * (HALF - 7) / 100, cy + ny * side * (HALF - 7) / 100, -0.010))
            s.use(kit.hue(P.NAIL, worn=0)).ball((cx + nx * side * (HALF - 7) / 100, cy + ny * side * (HALF - 7) / 100, 0.056), 0.009, (1, 1, 0.5), 1)
        x, n = x + BOARD * math.cos(turn), n + 1
    # The two beams under them, their ends just showing.
    s.use(tones[2])
    for line in ends.values():
        s.tube(line, 0.035, 8)
    # Without the pen: walked over, it must not read as a thing in the way.
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def stepping_stones(hazards):
    x0, x1, step = STONES
    s = kit.Shape("steps", 9)
    r = s.rnd
    tones = [kit.hue(c, second=d, grain=11, mottle=0.13, bump=0.35, worn=0.4, moss=P.MOSS, mossy=0.16) for c, d in ((P.STEP, P.STONE_WARM), (P.STEP_LIT, P.STEP), (P.STONE_WARM, P.STEP))]
    x, k = float(x0), 0
    while x < x1:
        y = float(trail(x)) + (9 if k % 2 else -9)
        wide, turn, ring = r.uniform(0.135, 0.185), r.uniform(0, math.tau), [(1 + r.uniform(-0.15, 0.10)) for _ in range(11)]
        off = from_pond(np.array([x], F), np.array([y], F), hazards)[0] if hazards else 999
        if off > 40:
            a, b, _ = (float(v) for v in place(x, y))
            # A flat slab with uneven, worn sides, sunk to its top.
            corners = len(ring)
            at = lambda i, q, z: (a + wide * ring[i % corners] * q * math.cos(turn + i * math.tau / corners), b + wide * 0.94 * ring[i % corners] * q * math.sin(turn + i * math.tau / corners), z)
            rows = [[at(i, q, z) for i in range(corners + 1)] for q, z in ((1.03, -0.06), (1.0, 0.012), (0.92, 0.026), (0.55, 0.031), (0.0, 0.030))]
            s.use(tones[k % 3]).sheet(rows)
        x, k = x + step * r.uniform(0.85, 1.2), k + 1
    # Flush with the ground: the pen would find an edge here and none there.
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def laid(layout, dressed):
    for k, (x0, x1) in enumerate(BOARDWALKS):
        boardwalk(f"boardwalk-{k}", x0, x1, 21 + k)
    stepping_stones(layout["hazards"] if dressed else [])
