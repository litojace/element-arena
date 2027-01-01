"""The south edge's flower walk: beds of tulips in drifts of one color inside
a low box edging, a clipped hedge behind them, and the flower wheel in the
park's circle. Where each bed lies is worked out here, once, for the ground,
the grass and the flowers."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UP, UNIT, place
from kinds import LITTLE

from . import clipped
from . import palette as P

EDGING = (5.5, 5.0)             # px: how wide, how high
HEDGE = (1706, 1719, 13)        # y from, y to, height
LANE_ROOM = 10                  # px between the lane and the hedge's end
WHEEL = (48, 23)                # the flower wheel's soil, across and down
CHEER = 0.42                    # how much of a petal shows in the shade too
ROW, COLUMN = 14, 16            # px between tulips


def beds(layout):
    """Every bed's soil, (x0, x1, y0, y1)."""
    gate, (wide, tall) = layout["gate"], layout["size"]
    x, k, out = 30, 0, []
    while x < wide - 30:
        w = 150 + (k * 37) % 60
        if abs(x + w / 2 - gate["x"]) < 110 + w / 2:
            x += 40
        else:
            out.append((x, x + w, gate["y"] + 39, tall - 9))
            x += w + 26
        k += 1
    return [(a, min(b, wide - 14), c, d) for a, b, c, d in out]


def wheel(x, y, layout):
    """Px outside the flower wheel's edging; below 0 in it."""
    c = layout["circle"]
    rx, ry = WHEEL[0] + EDGING[0], WHEEL[1] + EDGING[0] / 2
    return (np.hypot((x - c["x"]) / rx, (y - c["y"]) / ry) - 1) * ry


def round_the_wheel(ring, layout):
    """A cobble's outline, worn away where it would lie under the wheel."""
    c, (rx, ry) = layout["circle"], (WHEEL[0] + EDGING[0] + 3, WHEEL[1] + EDGING[0] / 2 + 2)
    way = (ring - (c["x"], c["y"])) / (rx, ry)
    reach = np.hypot(*way.T)
    return np.where(reach[:, None] < 1, way / np.maximum(reach, 0.2)[:, None] * (rx, ry) + (c["x"], c["y"]), ring)


def tulip(seed, tones):
    """A cup of six petals on its stem between two broad leaves."""
    s = kit.Shape("tulip", seed)
    r = s.rnd
    green = kit.hue("#5fa04a", second="#3f7f3c", mottle=0.08, worn=0, vary=0)
    h = r.uniform(0.118, 0.140)
    s.use(green).tube([(0, 0, -0.01), (r.uniform(-0.01, 0.01), 0, h)], 0.006, 5)
    for side in (-1, 1):
        a = r.uniform(0.25, 0.45)
        rows = []
        for t in (0, 0.35, 0.7, 1):
            reach, up, half = math.sin(a) * 0.12 * t * side * (1 + 0.5 * t), 0.115 * t * (1 - 0.18 * t), 0.017 * math.sin(math.pi * min(0.95, t * 0.8 + 0.12))
            rows.append([(reach, -0.004 - half, up), (reach + 0.006 * side, -0.010, up + 0.004), (reach, 0.006 + half, up)])
        s.use(green).sheet(rows, both=True)
    petal = kit.hue(tones[0], second=tones[1], mottle=0.10, rough=0.6, worn=0, vary=0.03, glow=CHEER)
    lit = kit.hue(tones[1], mottle=0.06, rough=0.6, worn=0, vary=0.03, glow=CHEER)
    for k in range(6):
        a = (k + 0.5 * (k // 3)) * math.tau / 3 + 0.5
        near = math.sin(a) < 0
        c, d = math.cos(a), math.sin(a)
        rows = []
        for t, out, half in ((0, 0.006, 0.010), (0.35, 0.036, 0.030), (0.7, 0.038, 0.027), (1, 0.026, 0.004)):
            z = h + 0.080 * t
            rows.append([(c * out - d * half * q, d * out + c * half * q, z) for q in (-1, 0, 1)])
        s.use(lit if near and k < 3 else petal).sheet(rows, both=True)
    return s.mesh()


def plant(layout, window):
    """The beds' tulips, their edging, the hedge and the wheel, where the window shows them."""
    x0, x1, y0, y1 = window
    lane, seen = layout["paths"][-1], beds(layout)
    if y1 < seen[0][2] - 40:
        return
    r = np.random.default_rng(83)
    kinds = [[tulip(10 * i + k, tones) for k in range(4)] for i, tones in enumerate(P.TULIPS)]
    stand = lambda tones, x, y, size: x0 < x < x1 and kit.stand(kinds[tones][int(r.integers(4))], [float(v) for v in place(x, y, 0)], size, r.uniform(-0.5, 0.5), index=LITTLE)
    edging, (wide, tall) = [], EDGING
    for k, (a, b, c, d) in enumerate(seen):
        for j, y in enumerate(np.arange(c + 11, d - 1, ROW)):
            for x in np.arange(a + 9 + (j % 2) * 8, b - 6, COLUMN):
                stand(k % len(P.TULIPS), x + r.uniform(-2, 2), y + r.uniform(-1.5, 1.5), r.uniform(0.92, 1.12))
        edging += [(a - wide, b + wide, c - wide, c, tall), (a - wide, b + wide, d, d + wide, tall), (a - wide, a, c, d, tall), (b, b + wide, c, d, tall)]
    near = lambda b: b[1] > x0 and b[0] < x1
    edging = [b for b in edging if near(b)]
    if edging:
        clipped.row("edging", edging, 84)
    middle, half = lane["pts"][0][0], lane["w"] / 2 + LANE_ROOM
    ends = (-layout["margin"] - 60, middle - half - 14), (middle + half + 14, layout["size"][0] + layout["margin"] + 60)
    hedge = [(max(a, x0), min(b, x1), *HEDGE) for a, b in ends if near((a, b))]
    clipped.row("hedge", hedge, 85)
    clipped.balls("hedge ends", [(middle + side * (half + 12), HEDGE[1] - 6) for side in (-1, 1)], 14, 86)
    c = layout["circle"]
    clipped.ring("wheel", c["x"], c["y"], WHEEL[0] + wide / 2, WHEEL[1] + wide / 4, wide, tall, 87)
    for ring, tones in enumerate((0, 1, 2, 3)):
        rx, ry = 41 - ring * 11, 19 - ring * 5.2
        n = max(1, round(rx * 0.62))
        for k in range(n):
            a = k / n * math.tau
            stand(tones, c["x"] + math.cos(a) * rx, c["y"] + math.sin(a) * ry, 0.80)
