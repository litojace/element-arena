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
        s.use(stone(P.WALL, P.WALL_DARK))
        s.block(a, m - open_, front - deep, front, low, spring, 0.01).block(m + open_, b, front - deep, front, low, spring, 0.01)
        turn = [math.pi * t / 14 for t in range(15)]
        bow = [(m + open_ * math.cos(t), spring + open_ * math.sin(t)) for t in turn]
        for (x1, u1), (x2, u2) in zip(bow, bow[1:]):
            s.solid([(x2, front, u2), (x1, front, u1), (x1, front, high), (x2, front, high)], [(x2, front - deep, u2), (x1, front - deep, u1), (x1, front - deep, high), (x2, front - deep, high)])
        for lo, hi in ((a, m - open_), (m + open_, b)):
            s.block(lo, hi, front - deep, front, spring, high, 0.01)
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
