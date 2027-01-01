"""The fifth zone's cover: a shut temple door under a gable with the sun in it, a
low wall with a still pool along its top, champagne rock with clear quartz, an
obelisk with a gold point. Each fills its solid footprint and is nowhere drawn
outside it."""
import courtkit  # noqa: F401
from built import Built

from spire import stones
from spire.flat import standing, standing_round, sun_line
from spire.stones import cap, column, courses, lit_wall, wall

from .looks import cedar, gold, water


def gate(p, name, x, y, w, h, seed):
    """Two cedar leaves between columns, shut; a gold sun on the gable."""
    s, front, deep = Built(name), y + h - 1, 20
    back, middle = front - deep, x + w / 2
    high = h - deep - 1                     # the gable's point
    beam = high - w * 0.30                  # where the gable begins
    inner = w * 0.27
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 9, 1, w / 3, seed)
    s.use(wall(p)).block(x + 7, x + w - 7, back + 2, front - 8, 9, beam - 6, 0.01)
    for side in (-1, 1):
        a, b = sorted((middle + side * 0.6, middle + side * inner))
        s.use(cedar(0)).block(a, b, front - 10, front - 6.6, 9, beam - 8, 0.006)
        # Two panels in a leaf, a gold stud in each corner of them.
        for low, top in ((12.5, 9 + (beam - 17) * 0.44), (12 + (beam - 17) * 0.50, beam - 11.5)):
            s.use(cedar(1)).block(a + 3, b - 3, front - 8, front - 6, low, top, 0.006)
            s.use(gold()).round((a + b) / 2, front - 6, [(0, (low + top) / 2 - 1.4), (2.0, (low + top) / 2), (0, (low + top) / 2 + 1.4)], n=10)
        s.use(gold()).block(middle + side * 2.6 - 0.8, middle + side * 2.6 + 0.8, front - 7, front - 5, 9 + (beam - 17) * 0.40, 9 + (beam - 17) * 0.60, 0.003)
    for a in (middle - inner - 1.5, middle + inner + 1.5):
        s.use(lit_wall(p)).block(a - 2, a + 2, front - 11, front - 5.4, 9, beam - 6, 0.006)
    for a in (x + 9.5, x + w - 9.5):
        column(s, p, a, front - 7.5, 9, beam - 6, 5.2, gold())
    s.use(cap(p)).block(x + 2, x + w - 2, back + 1, front - 1.5, beam - 7, beam, 0.012)
    s.use(gold()).block(x + 2.6, x + w - 2.6, front - 3, front - 0.9, beam - 4.4, beam - 2.6, 0.002)
    for grow, look, near in ((0, cap(p), front - 1.5), (4.2, wall(p), front - 0.9)):
        standing(s.use(look), [(x + 1.5 + grow * 2.4, beam - 0.2 + grow * 0.5), (x + w - 1.5 - grow * 2.4, beam - 0.2 + grow * 0.5), (middle, high - grow)], near, back + 1)
    r = (high - beam) * 0.27
    standing(s.use(gold()), sun_line(middle, beam + (high - beam) * 0.42, r), front - 0.2, front - 2)
    standing_round(s.use(lit_wall(p)), middle, beam + (high - beam) * 0.42, r * 0.44, front + 0.2, front - 2)
    return s.done()


def pool_wall(p, name, x, y, w, h, seed):
    """A low wall that runs away from us under one coping; still water lies along
    its top in a gold rim, a gold band runs round it."""
    s, front, high = Built(name), y + h - 1, 40
    back = y + high + 1
    courses(s, p, x + 2, x + w - 2, back, front - 2, 0, high - 9, 2, 34, seed)
    s.use(gold()).block(x + 1.4, x + w - 1.4, back + 4, front - 1.2, high - 16.5, high - 12.5, 0.004)
    a, b, c, d = x + 13, x + w - 13, back + 10, front - 11
    for left, right, top, low in ((x + 0.5, a, back, front), (b, x + w - 0.5, back, front), (a - 1, b + 1, back, c), (a - 1, b + 1, d, front)):
        s.use(cap(p)).block(left, right, top, low, high - 9, high, 0.02)
    for left, right, top, low in ((a - 1.8, a + 0.6, c - 1.6, d + 1.6), (b - 0.6, b + 1.8, c - 1.6, d + 1.6), (a - 1.8, b + 1.8, c - 1.6, c + 0.4), (a - 1.8, b + 1.8, d - 0.4, d + 1.6)):
        s.use(gold()).block(left, right, top, low, high - 4, high + 0.6, 0.003)
    s.use(water()).block(a, b, c, d, high - 8, high - 3, 0)
    return s.done()


def obelisk(p, name, x, y, w, h, seed):
    """An obelisk on a stepped foot; its point is gold, a small sun on its face."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    axis = front - 16
    courses(s, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 10, 1, w / 3, seed)
    s.use(cap(p)).block(x + 9, x + w - 9, front - 28.5, front - 3.5, 10, 15, 0.02)
    s.use(lit_wall(p)).block(x + 17, x + w - 17, front - 25, front - 7, 15, 20, 0.014)
    high = h - 17 - 1
    shaft = [(17.5, 20), (11.5, high - 15)]
    side = lambda r, up: [(middle - r, axis + r * 0.60, up), (middle + r, axis + r * 0.60, up), (middle + r, axis - r * 0.60, up), (middle - r, axis - r * 0.60, up)]
    s.use(lit_wall(p)).solid(side(*shaft[0]), side(*shaft[1]))
    s.use(gold()).solid(side(12.6, high - 16), side(12.6, high - 13))
    s.solid(side(11.6, high - 13.2), side(0.3, high))
    up, far = 20 + (high - 35) * 0.62, 13.4
    standing(s.use(gold()), sun_line(middle, up, 7.6), axis + far * 0.60 + 1, axis + far * 0.60 - 2)
    standing_round(s.use(cap(p)), middle, up, 3.3, axis + far * 0.60 + 1.5, axis + far * 0.60 - 1)
    for k in range(2):
        low = 25 + 6.5 * k
        r = 17.5 - (low - 20) / (high - 35) * 6
        s.use(gold()).block(middle - r - 0.3, middle + r + 0.3, axis - r * 0.6, axis + r * 0.60 + 0.4, low, low + 1.8, 0.002)
    return s.done()


def cover(p, layout):
    return stones.cover(p, layout, dict(gates=gate, walls=pool_wall, pylons=obelisk))
