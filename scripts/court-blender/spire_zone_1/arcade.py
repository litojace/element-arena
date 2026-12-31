"""Round arches in a row, as the old coliseum had them: the tower's sides and
the ruin that stands in the clouds."""
import math

import courtkit  # noqa: F401
import kit

from . import palette as P


def stone(col, second):
    return kit.hue(col, second=second, grain=13, mottle=0.12, bump=0.35, worn=0.35, vary=0, blocks=(0.62, 0.20, P.WALL_DARK, 0))


def plain(col, second):
    return kit.hue(col, second=second, grain=13, mottle=0.10, bump=0.30, worn=0.40, vary=0)


def arcade(s, x0, front, low, high, many, pitch=160, deep=26, open_=58, seen_through=False):
    """`many` arches from x0 on, `pitch` px from one to the next, between `low`
    and `high`. `seen_through`: nothing closes them behind."""
    spring = high - 14 - open_
    for k in range(many):
        a, b, m = x0 + pitch * k, x0 + pitch * (k + 1), x0 + pitch * (k + 0.5)
        # One face a bay: cut in slices, each joint would wear like an edge.
        bow = [(m - open_ * math.cos(t), spring + open_ * math.sin(t)) for t in (math.pi * n / 28 for n in range(29))]
        bay = [(b, high), (a, high), (a, low), (m - open_, low), *bow, (m + open_, low), (b, low)]
        s.use(stone(P.WALL, P.WALL_DARK)).solid([(x, front, u) for x, u in bay], [(x, front - deep, u) for x, u in bay])
        s.use(plain(P.WALL_LIT, P.WALL))
        for t in range(11):
            p, q = (math.pi * (t + e) / 11 for e in (0.03, 0.97))
            ring = lambda y: [(m + r * math.cos(w), y, spring + r * math.sin(w)) for r, w in ((open_ - 2, p), (open_ + 11, p), (open_ + 11, q), (open_ - 2, q))]
            s.solid(ring(front + 2.5), ring(front - 6))
        s.block(a - 12, a + 12, front - 8, front + 4, low, high, 0.012)
        s.use(plain(P.CAP, P.WALL_LIT)).block(a - 15, a + 15, front - 8, front + 6, spring - 4, spring + 5, 0.012)
        if not seen_through:
            s.use(kit.hue(P.HOLLOW, mottle=0.05, worn=0, vary=0)).block(a, b, front - deep - 30, front - deep, low, high, 0)
    s.use(plain(P.WALL_LIT, P.WALL)).block(x0 + pitch * many - 12, x0 + pitch * many + 12, front - 8, front + 4, low, high, 0.012)
