"""The training hall along the back: a raised sill, paper screens between dark
posts, a transom of carved waves over them, and the clay end walls. Its roof
is roof.py's, its alcove alcove.py's. Measured from its foot, in drawn px."""
import math

import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND, LITTLE, PAVING, THING
from built import Built, at

from . import palette as P
from .ground import BACK

MIDDLE = 800
BAY = 200
POSTS = tuple(x for x in range(0, 1601, BAY) if x != MIDDLE)   # none before the scroll
ENDS = -62, 1662                # the hall's own two ends
ALCOVE = 600, 1000              # two bays in the middle, open
SCREENS = tuple(a for a in POSTS[:-1] if not ALCOVE[0] <= a < ALCOVE[1])
POST = 8                        # half a post's width
SILL, FOOT, PAPER = 9, 27, 92   # how high the sill, the screens' boards and their paper reach
LINTEL, WAVES, HEAD = 101, 122, 138
WALL = BACK - 10                # the plane the screens stand in

# The bays whose paper shows the bamboo outside: how far along, its lean, height.
STEMS = {0: ((34, 5, 58), (62, -4, 40)), 400: ((140, -6, 56), (164, 4, 38)),
         1000: ((40, 5, 52),), 1400: ((128, 6, 57), (158, -5, 43))}


def beam(s, x0, x1, low, high, out, chamfer=0.010):
    """A board along the wall, its face `out` px toward us from the screens."""
    return s.block(x0, x1, WALL - 6, WALL + out, low, high, chamfer)


def screen(s, x0, x1, out):
    """One sliding screen: paper on its lattice over a cedar board."""
    s.use(P.paper())
    beam(s, x0 + 2, x1 - 2, FOOT, PAPER, out - 2, 0)
    s.use(P.cedar(1))
    for a, b in ((x0, x0 + 4), (x1 - 4, x1)):
        beam(s, a, b, SILL, PAPER, out + 1.5)
    for low, high in ((SILL, SILL + 4), (FOOT - 2, FOOT + 2), (PAPER - 3, PAPER)):
        beam(s, x0 + 4, x1 - 4, low, high, out + 1)
    s.use(P.dark())
    beam(s, x0 + 4, x1 - 4, SILL + 4, FOOT - 2, out - 1, 0)
    s.use(P.cedar(2))
    for k in range(1, 4):
        x = x0 + (x1 - x0) * k / 4
        beam(s, x - 0.9, x + 0.9, FOOT, PAPER, out - 0.6, 0.002)
    for k in range(1, 4):
        up = FOOT + (PAPER - FOOT) * k / 4
        beam(s, x0 + 4, x1 - 4, up - 0.9, up + 0.9, out - 0.5, 0.002)


def screens():
    s = Built("hall-screens", 1)
    for a in SCREENS:
        mid = a + BAY / 2
        screen(s, a + POST, mid + 2, 0)
        screen(s, mid - 2, a + BAY - POST, 2.5)
    s.done(PAVING)


def bamboo_shade():
    """Bamboo outside, its shade on the paper."""
    s = Built("hall-bamboo-shade", 2).use(P.paper_shade())
    # Just before the paper, behind the lattice: the right screen stands further out.
    flat = lambda ring, lift: s.add([at(x, WALL + lift, up) for x, up in ring], [tuple(range(len(ring)))])
    for bay, stems in STEMS.items():
        for n, (along, lean, tall) in enumerate(stems):
            lift = (-1.7 if along < BAY / 2 else 0.8) + n * 0.2
            spot = lambda t: (bay + along + lean * t ** 1.6, FOOT + 2 + tall * t)
            for k in range(6):
                (x0, u0), (x1, u1) = spot(k / 6), spot((k + 0.9) / 6)
                half = 1.9 - 0.18 * k
                flat([(x0 - half, u0), (x0 + half, u0), (x1 + half, u1), (x1 - half, u1)], lift)
            for k, side in ((2, 1), (3, -1), (4, 1), (5, -1), (6, 1), (6, -1)):
                x, up = spot(min(k / 6, 0.97))
                for turn, long in ((0.15, 15), (-0.45, 17), (-1.0, 13)):
                    c, q = side * math.cos(turn), math.sin(turn)
                    ring = [(x + c * long * t - q * h, up + q * long * t + c * h) for t, h in ((0, 0), (0.25, -1.3), (0.6, -1.1), (1, 0), (0.6, 1.1), (0.25, 1.3))]
                    if all(bay + POST + 5 < p < bay + BAY - POST - 5 and FOOT + 3 < q_ < PAPER - 4 for p, q_ in ring):
                        flat(ring, lift + 0.05)
    s.done(GROUND)


def posts():
    s = Built("hall-posts", 3)
    for x in POSTS:
        s.use(P.post()).block(x - POST, x + POST, WALL - 8, WALL + 7, 0, HEAD, 0.018)
        s.use(P.brass()).block(x - POST - 0.6, x + POST + 0.6, WALL - 8, WALL + 7.6, 2, 7, 0.006)
    for x in ENDS:
        s.use(P.post()).block(x - POST, x + POST, WALL - 8, WALL + 7, 0, HEAD, 0.018)
    s.done(THING)


def beams():
    """The sill below, the lintel and the head beam above, a brass nail cover
    where each crosses a post. The two end posts go without: a sharper picture
    meets a softer one on them (cut.py)."""
    left, right = ENDS
    s = Built("hall-beams", 4).use(P.dark())
    s.block(left - 6, right + 6, WALL - 8, BACK, -2, SILL - 3, 0.02)
    s.use(P.cedar(0)).block(left - 4, right + 4, WALL - 8, BACK - 2, SILL - 3, SILL, 0.012)
    s.use(P.dark())
    beam(s, left - 8, right + 8, WAVES, HEAD, 9, 0.016)
    s.use(P.cedar(1))
    for x0, x1 in ((left, ALCOVE[0]), (ALCOVE[1], right)):
        beam(s, x0, x1, PAPER, LINTEL, 9, 0.014)
    for x in POSTS[1:-1]:
        for r, colour in ((3.4, P.brass()), (1.6, P.plain("#b9822f", metal=0.4, rough=0.35, worn=0))):
            for up in (PAPER + 4.5, WAVES + 7):
                if up < WAVES and ALCOVE[0] < x < ALCOVE[1]:
                    continue
                s.use(colour).ball(at(x, WALL + 9.3, up), r / 100, (1, 0.5 if r > 2 else 1.3, 1), 2)
    s.done(THING)


def waves():
    """Waves cut through a board, paper behind it."""
    s = Built("hall-wave-paper", 5).use(P.paper())
    for a in SCREENS:
        beam(s, a + POST, a + BAY - POST, LINTEL, WAVES, 0, 0)
    s.done(GROUND)
    s = Built("hall-waves", 6).use(P.cedar(2))
    many, wide = 8, (BAY - 2 * POST) / 8
    for a in SCREENS:
        for row in range(2):
            for k in range(many + row % 2):
                mid = a + POST + (k + (0 if row % 2 else 0.5)) * wide
                for q in (10.5, 5.8):
                    arc = [(mid + q * math.cos(t), LINTEL + row * 9 + q * math.sin(t)) for t in np.linspace(0, math.pi, 11)]
                    arc = [p for p in arc if a + POST <= p[0] <= a + BAY - POST and p[1] < WAVES]
                    if len(arc) > 2:
                        s.rod([(x, WALL + 1.5, up) for x, up in arc], 1.0, 5)
    s.done(LITTLE)


def end_walls():
    """Clay between the last posts and the hall's ends, a board at its foot."""
    s = Built("hall-ends", 7)
    for x0, x1 in ((ENDS[0], 0), (1600, ENDS[1])):
        s.use(P.plaster())
        beam(s, x0, x1, FOOT, WAVES, 1, 0)
        s.use(P.cedar(2))
        beam(s, x0, x1, SILL, FOOT, 3, 0.008)
        beam(s, x0, x1, FOOT, FOOT + 3, 4.5, 0.006)
    s.done(PAVING)


def stand():
    for thing in (screens, bamboo_shade, posts, beams, waves, end_walls):
        thing()
