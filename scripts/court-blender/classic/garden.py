"""The garden round the deck: the deck's own edge beams on their posts, the
granite kerb round the raked gravel, a paved way out from the middle of the
deck, a few stones and two lanterns."""
import math

import courtkit  # noqa: F401
import kit
from kinds import THING
from built import Built, at
from game_view import UP

from . import palette as P

# What the rake goes round: a stone's spot (px) and how wide it is.
STONES = (240, 1010, 24), (1340, 1004, 30), (1418, 1030, 14)
LANTERNS = (-74, 1052), (1674, 1052)
STEP = 800, 942                                     # the stone to step down on, before the deck's middle
PAVED = tuple((800, y) for y in range(974, 1400, 27))   # the way on from it

# The deck's feet: one at each corner, the rest clear of the court's sides, where
# a sharper picture meets a softer one (cut.py).
FEET = -15, *range(50, 1551, 100), 1615


def deck_edge():
    from .ground import BACK, EDGE, FRONT, GARDEN
    left, right = -EDGE, 1600 + EDGE
    s = Built("deck-edge", 1).use(P.plain("#3a261b", worn=0)).block(left + 6, right - 6, FRONT - 16, FRONT - 12, GARDEN - 2, -4, 0)
    s.use(P.dark())
    for x in FEET:
        s.block(x - 6, x + 6, FRONT - 13, FRONT - 5, GARDEN - 2, -8, 0.012)
        s.use(P.granite(1)).block(x - 10, x + 10, FRONT - 14, FRONT - 1, GARDEN - 2, GARDEN + 4, 0.02)
        s.use(P.dark())
    s.use(P.cedar(2)).block(left - 4, right + 4, FRONT - 9, FRONT + 3, -11, 1.4, 0.018)
    s.use(P.brass())
    for x in range(100, 1501, 200):
        s.ball(at(x, FRONT + 3, -5), 0.030, (1, 0.45, 1), 2)
    s.use(P.cedar(2))
    for x0, x1 in ((left - 4, left + 11), (right - 11, right + 4)):
        s.block(x0, x1, BACK - 8, FRONT - 9, -11, 1.3, 0.014)
    s.done(THING)


def kerb_stones():
    """Cobbles set end to end round the gravel, each its own."""
    from .ground import EDGE, FRONT, GARDEN, RAKED, RAKED_FRONT
    left, right, front = -EDGE - RAKED, 1600 + EDGE + RAKED, FRONT + RAKED_FRONT
    s = Built("kerb", 2)

    def cobble(x, y, along):
        s.use(P.granite(s.rnd.randrange(3), 0.30))
        size = s.rnd.uniform(6.6, 8.4)
        long = (1.25, 0.95) if along else (0.95, 1.25)
        s.ball(at(x + s.rnd.uniform(-1, 1), y + s.rnd.uniform(-1, 1), GARDEN + 2), size / 100, (*long, 0.75), 2, 0.16)

    for n in range(round((right - left) / 17) + 1):
        x = left + n * 17
        if abs(x - 800) > 44:
            cobble(x, front, True)
    for x in (left, right):
        for n in range(1, round((front + 18) / 11.5)):
            cobble(x, front - n * 11.5, False)
    s.done(THING)


def paving():
    """One broad step and the slabs that lead on from it, all on the middle line."""
    from .ground import GARDEN
    s = Built("step", 3).use(P.granite(2, 0.18))
    x, y = STEP
    s.block(x - 62, x + 62, y - 14, y + 12, GARDEN - 2, GARDEN + 15, 0.05)
    for n, (x, y) in enumerate(PAVED):
        s.use(P.granite((0, 2, 1)[n % 3], 0.25))
        split = (0, -14, 12)[n % 3]
        if split:
            s.block(x - 40, x + split - 1, y - 11, y + 11, GARDEN - 2, GARDEN + 4.5, 0.03)
            s.block(x + split + 1, x + 40, y - 11, y + 11, GARDEN - 2, GARDEN + 4.5, 0.03)
        else:
            s.block(x - 40, x + 40, y - 11, y + 11, GARDEN - 2, GARDEN + 4.5, 0.03)
    s.done(THING)


def stones():
    from .ground import GARDEN
    from .growing import cushion
    s = Built("garden-stones", 4)
    for n, (x, y, r) in enumerate(STONES):
        s.use(P.granite(n, 0.55)).ball(at(x, y, GARDEN + r * 0.25), r / 100, (1, 0.9, 0.95), 3, 0.34)
        for k in range(3):
            a = 0.6 + k * 1.1
            cushion(s, x + r * 0.9 * math.cos(a), y + r * 0.55 * math.sin(a), GARDEN + 1, r * 0.26)
    s.done(THING)


def lanterns():
    """Two stone lanterns at the deck's front corners: the court's own tall one,
    larger and without its bed."""
    from .ground import GARDEN
    from .lanterns import KERB, tall
    size = 1.45
    for n, (x, y) in enumerate(LANTERNS):
        s = Built("garden-lantern", n)
        s.use(P.granite(1, 0.3))
        a, b, c = at(x, y, GARDEN)
        s.move((a, b, c - KERB / UP * size), scale=size)
        tall(s, 0, 0)
        s.move()
        s.done(THING)


def stand():
    for thing in (deck_edge, kerb_stones, paving, stones, lanterns):
        thing()
