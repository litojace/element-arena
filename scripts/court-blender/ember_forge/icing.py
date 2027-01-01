"""What a pastry cook puts on top: piped cream, glaze that runs, fruit and
sprinkles."""
import math
import random

import courtkit  # noqa: F401
from kit import TAU

from game_view import GROUND_Y

from . import palette as P
from .built import at, drawn_in, raised




def rosette(s, x, y, up, r, high, ribs=7, turns=0.35):
    """One turn of the piping bag: a ribbed cone, twisted to its tip."""
    n, rings = ribs * 4, []
    for j in range(9):
        u = j / 8
        wide = r * (1 - u) ** 0.7 * (0.86 + 0.5 * u * (1 - u)) + 0.25
        ring = []
        for i in range(n):
            t = TAU * i / n
            k = wide * (1 + 0.20 * math.cos(ribs * t))
            ring.append((x + k * math.cos(t + turns * TAU * u), y + k * GROUND_Y * math.sin(t + turns * TAU * u), up + high * u))
        rings.append(ring)
    return s.loft(rings)


# The rope of a swirl: how often it goes round, and how thick it is (px).
TURNS, ROPE = 3.1, 11.0


def _rope(u, r, high):
    """The middle of the rope, u = 0 to 1 along it: angle, px out, px up."""
    return TAU * TURNS * u - 0.6, max(0.0, (r - ROPE) * (1 - u) ** 0.85), ROPE * 0.55 + (high - ROPE * 0.9) * u ** 0.92


def on_swirl(u, r, high):
    """A spot on the rope's outer, upper side, as `_rope` gives its middle."""
    turn, out, up = _rope(u, r, high)
    fat = ROPE * (1 - 0.62 * u)
    return turn, out + 0.74 * fat, up + 0.56 * fat


def swirl(s, x, y, up, r, high, ribs=6):
    """Frosting piped round and round to a tip: one ribbed rope."""
    rows, steps, n = [], int(TURNS * 40), ribs * 6
    for k in range(steps + 1):
        u = k / steps
        t, out, mid = _rope(u, r, high)
        fat = ROPE * (1 - 0.62 * u) * min(1, 0.25 + 9 * u) * min(1, 0.02 + 7 * (1 - u))
        row = []
        for i in range(n + 1):
            b = TAU * i / n
            k2 = fat * (1 + 0.13 * math.cos(ribs * b + 5 * u))
            o = out + k2 * math.cos(b)
            row.append(at(x + o * math.cos(t), y + o * GROUND_Y * math.sin(t), up + mid + k2 * 0.80 * math.sin(b)))
        rows.append(row)
    return s.sheet(rows)


def runs(s, ring, top, over, seed, short=3.0, long=15.0, every=8):
    """Glaze poured over a cake's top: it lies on it, turns over the edge and
    runs down in drips, no two alike. `over`: how far out it stands (px)."""
    r, n = random.Random(seed), len(ring)
    lows = [0.0] * n
    for k in range(0, n, every):
        mid, long_, wide = k + r.uniform(-1.5, 1.5), r.uniform(0.25, 1) ** 1.3 * long, r.uniform(2.2, 3.4)
        for i in range(n):
            d = min(abs(i - mid), n - abs(i - mid)) / wide
            if d < 1:
                lows[i] = max(lows[i], long_ * math.sqrt(1 - d * d))
    down = [top - short - v for v in lows]
    fat = [1 + 0.5 * (v / long) for v in lows]
    outer = lambda k: [drawn_in(ring, -over * k * f)[i] for i, f in enumerate(fat)]
    rows = [raised(outer(0.0), [d - 0.6 for d in down]), raised(outer(0.8), [d - 0.9 for d in down]), raised(outer(1.25), [d + 1.0 for d in down]), raised(outer(1.0), [d + 3.0 for d in down]),
            raised(outer(0.9), top - 1.6), raised(outer(0.5), top + 0.3), raised(drawn_in(ring, 2.2), top + 1.4), raised(drawn_in(ring, 8), top + 1.6)]
    return s.loft(rows)


def strawberry(s, x, y, up, r, turn=0.0):
    """A whole one on its shoulders, its tip up, seeds all round."""
    s.use(P.fruit(P.STRAW, P.STRAW_DARK)).round(x, y, [(r * 0.45, up), (r * 0.92, up + r * 0.28), (r, up + r * 0.55), (r * 0.72, up + r * 1.05), (r * 0.30, up + r * 1.42), (0.1, up + r * 1.52)], 18)
    s.use(P.cream(P.SEED))
    for k in range(9):
        t, u = turn + TAU * k * 0.382, 0.35 + 0.1 * (k % 9)
        out = r * (1.02 - max(0, u - 0.5) * 0.85)
        s.orb(x + out * math.cos(t), y + out * GROUND_Y * math.sin(t), up + r * u, r * 0.085, (1, 1, 1.5), 1)


def blueberry(s, x, y, up, r):
    s.use(P.fruit(P.BERRY, P.BERRY_LIT)).orb(x, y, up + r * 0.7, r, (1, 1, 0.92), 3)
    s.ring(x, y, up + r * 1.42, r * 0.36, r * 0.12, 10)


def cherry(s, x, y, up, r):
    s.use(P.fruit(P.CHERRY, "#b72a40")).orb(x, y, up + r * 0.7, r, (1, 1, 0.92), 3)
    s.use(P.fruit("#7f9a4c", "#6b8440")).rod([(x, y, up + r * 1.3), (x + r * 0.25, y, up + r * 1.7), (x + r * 0.85, y, up + r * 2.0)], [0.8, 0.6, 0.8], 6)


def leaf(s, x, y, up, r, turn):
    """A mint leaf: two halves with a fold between them."""
    s.use(P.fruit(P.LEAF, "#58984a"))
    rows = []
    for j in range(7):
        u = j / 6
        wide = r * 0.42 * math.sin(math.pi * u ** 0.8)
        mid = (x + r * 1.3 * u * math.cos(turn), y + r * 1.3 * u * math.sin(turn) * GROUND_Y)
        rows.append([at(mid[0] - k * wide * math.sin(turn), mid[1] + k * wide * math.cos(turn) * GROUND_Y, up + r * (0.5 * u - 0.35 * u * u) + abs(k) * wide * 0.5) for k in (-1, -0.5, 0, 0.5, 1)])
    return s.sheet(rows)


def sprinkle(s, x, y, up, r, turn, tone, rise=0.0, long=2.6):
    a, b = math.cos(turn) * long, math.sin(turn) * long * GROUND_Y
    s.use(P.glaze(tone)).rod([(x - a, y - b, up - rise), (x - a * 0.8, y - b * 0.8, up - rise * 0.8), (x + a * 0.8, y + b * 0.8, up + rise * 0.8), (x + a, y + b, up + rise)], [r * 0.5, r, r, r * 0.5], 6)
