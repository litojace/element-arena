"""The bakery's sill close to us at the picture's left (shallows-sill): nine
shell buns cooling on a scalloped cloth, sugar on their ribs."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape, hue, timber

from paved import stone
from shallows_light import daylight

from .views import PANEL

FRONT, BACK, TOP = 2.04, 2.28, 0.447  # the board: its two edges away, how high
END = 727     # where it ends, across
CLOTH = (150, 609)
BUN = 0.0365   # half as wide as one is
# From the bottom of the pile: across, how far back on the board, how high.
PILE = tuple((i - 1.5, 0.060, 0.0) for i in range(4)) + tuple((i - 1.0, 0.070, 0.043) for i in range(3)) + tuple((i - 0.5, 0.080, 0.086) for i in range(2))


def bun(s, at, turn):
    """A plump half shell lying on its flat side: ribs that fan up its face
    from the heel, a scalloped rim, sugar on top. `at` is under its middle."""
    ring, up = 144, 40
    rows = []
    for j in range(up):
        phi = -0.62 + (math.pi / 2 + 0.62) * j / (up - 1)  # from its flat underside to the top
        row = []
        for i in range(ring + 1):
            th = math.tau * i / ring
            x, y, z = math.cos(phi) * math.cos(th), math.cos(phi) * math.sin(th), math.sin(phi)
            fan = math.atan2(x, z + 0.62)
            k = 1 - 0.13 * (1 - abs(math.sin(fan * 4.5 + math.pi / 2))) ** 2.2 * min(1.0, max(0.0, (z + 0.62) * 2.5))
            row.append((x * k * BUN, y * k * BUN * 0.80, (z * k + 0.58) * BUN * 0.86))
        rows.append(row)
    q, t = math.cos(turn), math.sin(turn)
    put = lambda p: (at[0] + p[0] * q - p[1] * t, at[1] + p[0] * t + p[1] * q, at[2] + p[2])
    s.use(hue("#e0a25c", second="#c57f3e", mottle=0.14, grain=26, bump=0.15, worn=0, vary=0)).sheet([[put(p) for p in row] for row in rows])
    s.add([put(p) for p in rows[0][:-1]], [tuple(range(ring))[::-1]])
    s.use(hue("#fffaf0", worn=0, mottle=0.03, vary=0))
    for _ in range(34):
        s.ball(put(rows[s.rnd.randrange(17, 38)][s.rnd.randrange(76, 142)]), s.rnd.uniform(0.0008, 0.0016), n=1)


def cloth(s, x0, x1):
    """Linen over the board's front edge, its hem cut in scallops."""
    n, y_back = 144, BACK - 0.05
    hem = lambda u: 0.034 + 0.016 * abs(math.sin(u * math.pi * 9))
    fold = lambda u, d: 0.006 * math.sin(u * 31) * d
    cx = PANEL.spot(1800, 0)[0]
    line = lambda y, z, k=0.0: [(cx + (x0 + (x1 - x0) * i / n) * (y / FRONT), y - k * (1 + math.sin(i / n * 31)), z) for i in range(n + 1)]
    us = [i / n for i in range(n + 1)]
    rows = [line(y_back, TOP + 0.004), line((y_back + FRONT) / 2, TOP + 0.005), line(FRONT + 0.004, TOP + 0.005), line(FRONT - 0.006, TOP - 0.002)]
    flat = line(FRONT - 0.007, 0)
    for d in (0.4, 0.7, 1.0):
        rows.append([(p[0], p[1] - 0.004 * d * (1 + math.sin(u * 31)), TOP - hem(u) * d) for p, u in zip(flat, us)])
    s.use(hue("#fff8ea", second="#f1e4cc", grain=60, bump=0.03, mottle=0.04, worn=0, vary=0)).sheet(rows[::-1], both=True)


def build(camera, look_only=False):
    s = Shape("sill")
    side = lambda unit, away: PANEL.spot(unit, away)[0]
    left = side(-500, FRONT)
    for y0, y1, wood in ((FRONT, (FRONT + BACK) / 2, "#cda271"), ((FRONT + BACK) / 2, BACK, "#c2955f")):
        # (cut along our own line of sight: its end is never seen, a gray stub there read as see-through)
        stone(s.use(timber(wood, "#8d6844", vary=0)), [(left, y0), (side(END, y0), y0), (side(END - 12, y1), y1), (left, y1)], TOP, deep=0.036, edge=0.005)
    for i in range(5):  # the wall under it
        s.use(hue("#7fc4b4", second="#a4d6c6", wood=True, mottle=0.10, worn=0.35, vary=0))
        near, far = FRONT + 0.085, FRONT + 0.115
        stone(s, [(left, near), (side(END - 40, near), near), (side(END - 40, far), far), (left, far)], TOP - 0.037 - i * 0.062, deep=0.058, edge=0.004)
    lo, hi = (side(u, FRONT) - side(1800, FRONT) for u in CLOTH)
    cloth(s, lo, hi)
    mid = side(379, FRONT + 0.07)
    for i, (k, back, up) in enumerate(PILE):
        r = np.random.default_rng(70 + i)
        bun(s, (mid + k * BUN * 1.98, FRONT + back, TOP + 0.005 + up), float(r.uniform(-0.16, 0.16)))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    daylight()
    return camera
