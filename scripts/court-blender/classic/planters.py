"""Long planters: cedar boards in iron corners, one with a stand of young
bamboo, the other with dwarf bamboo round a mossy stone."""
import courtkit  # noqa: F401
from built import Built, at
from game_view import UP

from . import palette as P
from .bamboo import clump, greens, plant
from .growing import cushion, pebbles

HIGH = 30          # drawn px
WALL = 4


def box(s, x, y, w, h):
    """The box: three boards high, a rail round its top, feet under it."""
    x0, x1, back, front = x + 0.8, x + w - 0.8, y + HIGH + 0.8, y + h - 1.2
    for k in range(3):
        low, high = 2 + k * 8.6, 2 + (k + 1) * 8.6 - 0.7
        s.use(P.cedar(k)).block(x0 + 1, x1 - 1, back + 1, front - 0.8, low, high, 0.008)
    s.use(P.dark())
    for a in (x0 + 2, x1 - 9):
        s.block(a, a + 7, front - 7, front - 1, 0, 3, 0.004)
    deep = WALL * 0.65
    s.use(P.cedar(1))
    for a, b, k, f in ((x0, x1, front - deep, front), (x0, x1, back, back + deep), (x0, x0 + WALL, back + deep, front - deep), (x1 - WALL, x1, back + deep, front - deep)):
        s.block(a, b, k, f, 27, HIGH, 0.008)
    s.use(P.iron())
    for a, b in ((x0 + 0.4, x0 + 5), (x1 - 5, x1 - 0.4)):
        s.block(a, b, front - 2, front - 0.3, 2, 27, 0.004)
    s.use(P.brass())
    for a in (x0 + 2.7, x1 - 2.7):
        for up in (6, 14.5, 23):
            s.ball(at(a, front, up), 0.011, (1, 0.6, 1), 1)
    s.use(P.plain("#4b3626", "#3a2a1e", mottle=0.2, bump=0.5, worn=0)).block(x0 + 2, x1 - 2, back + 1, front - 1, 20, 27.6, 0)
    return x0 + WALL, x1 - WALL, back + deep, front - deep


def keep_in(x, y, w):
    """Whether a leaf that ends at this point (units) is drawn inside the footprint."""
    def inside(p):
        down = -p[1] * 65 - p[2] * UP
        return x + 1.5 < p[0] * 100 < x + w - 1.5 and down > y + 1.5
    return inside


def under(s, inner, keep):
    """Moss and pebbles over the earth."""
    x0, x1, back, front = inner
    r = s.rnd
    for _ in range(26):
        cushion(s, r.uniform(x0 + 3, x1 - 3), r.uniform(back + 3, front - 3), 26.6, r.uniform(3.5, 6.5))
    for _ in range(4):
        pebbles(s, r.uniform(x0 + 8, x1 - 8), r.uniform(back + 8, front - 6), 27.6, 6, 5)


def stand_of(s, inner, x, y, w, keep):
    """Young bamboo, the tallest toward us: no stem shows above the box's back."""
    x0, x1, back, front = inner
    tones = greens(P.LEAF_YOUNG)
    for k in range(9):
        share = (k + 0.5) / 9
        gy = back + (front - back) * share
        gx = x0 + (x1 - x0) * (0.5 + 0.33 * (-1, 0.55, -0.35, 1)[k % 4])
        top = min(gy - y - 4, 27 + 66 * s.rnd.uniform(0.82, 1))
        if top < 40:
            clump(s, gx, gy, 27, 22, 12, tones, 4, keep)
            continue
        plant(s, gx, gy, 26, top, 2.5, tones, s.rnd.uniform(-3, 3), k % 3, 12, 0.30, 17, keep, 3)
    for share, tall in ((0.70, 12), (0.95, 16)):
        clump(s, (x0 + x1) / 2 + 4, back + (front - back) * share, 27, 30, tall, tones, 9, keep)


def dwarf(s, inner, x, y, w, keep):
    """Dwarf bamboo in humps, a mossy stone standing among them."""
    x0, x1, back, front = inner
    tones = greens(P.LEAF + P.LEAF_YOUNG[1:])
    mid = (x0 + x1) / 2
    for share, tall, many in ((0.06, 10, 8), (0.17, 20, 13), (0.30, 26, 15), (0.43, 20, 10), (0.80, 22, 13), (0.93, 24, 14)):
        gy = back + (front - back) * share
        clump(s, mid + s.rnd.uniform(-5, 5), gy, 27, 34, tall, tones, many, keep)
    gy = back + (front - back) * 0.63
    s.use(P.granite(0, 0.55)).ball(at(mid + 2, gy, 34), 0.155, (1.0, 0.72, 1.35), 4, 0.22)
    s.use(P.granite(1, 0.5)).ball(at(mid - 12, gy + 5, 29), 0.085, (1.15, 0.8, 0.9), 3, 0.25)


KINDS = stand_of, dwarf


def planter(name, foot, n):
    x, y, w, h = foot
    s = Built(name, n + 7)
    inner, keep = box(s, x, y, w, h), keep_in(x, y, w)
    under(s, inner, keep)
    KINDS[n % 2](s, inner, x, y, w, keep)
    return [s.done()]
