"""The stairs up: seven steps between two low walls, and the arch at their top,
dark until the floor is cleared (`light_up`)."""
import math

import courtkit  # noqa: F401
import kit
from built import Built

from . import palette as P
from .crystal import crystal

STEPS, RISE, TREAD = 7, 5.2, 5.6
DOOR, TREADS = "spire-door", "spire-treads"


def _stone(col, second):
    return kit.hue(col, second=second, grain=15, mottle=0.09, bump=0.30, worn=0.42, vary=0)


def ring(s, x, y0, y1, up, inner, outer, many):
    """The arch's wedges, from one side round to the other."""
    for k in range(many):
        a, b = (math.pi * (k + e) / many for e in (0.025, 0.975))
        side = lambda y: [(x + r * math.cos(t), y, up + r * math.sin(t)) for r, t in ((inner, a), (outer, a), (outer, b), (inner, b))]
        s.solid(side(y1), side(y0))


def stairs(name, x, y, w, h, seed):
    s, front = Built(name), y + h - 1
    lit, cap = _stone(P.WALL_LIT, P.WALL), _stone(P.CAP, P.WALL_LIT)
    top, foot = STEPS * RISE, front - 1
    s.use(kit.painted(TREADS, P.CAP, second=P.WALL_LIT, grain=15, mottle=0.08, bump=0.3, worn=0.45, vary=0))
    for k in range(STEPS):
        s.block(x + 12, x + w - 12, foot - TREAD * STEPS - 14, foot - TREAD * k, RISE * k - 0.3, RISE * (k + 1), 0.010)
    for a in (x + 0.5, x + w - 12.5):
        s.use(lit)
        for k in range(3):
            s.block(a, a + 12, foot - TREAD * STEPS - 14, front - 15 * k, 0, 13 + 13.5 * k, 0.012)
            s.use(cap).block(a, a + 12, front - 15 * k - 15.5, front - 15 * k, 13 + 13.5 * k, 16 + 13.5 * k, 0.012).use(lit)
        crystal(s, a + 6, front - 7, 15, 4.6, 19, lit=True)
    back, near = foot - TREAD * STEPS - 14, foot - TREAD * STEPS - 2
    spring, inner, outer = top + 27, 23, 36
    s.use(lit)
    for a in (x + w / 2 - outer - 1, x + w / 2 + inner):
        for k in range(2):
            s.block(a, a + outer - inner + 1, back, near, top + 13.5 * k, top + 13.5 * (k + 1) - 0.5, 0.012)
    s.use(cap)
    ring(s, x + w / 2, back, near, spring, inner, outer, 9)
    s.use(kit.painted(DOOR, P.DOOR, mottle=0.04, worn=0, vary=0, bump=0))
    turn = [math.pi * k / 16 for k in range(17)]
    edge = [(x + w / 2 + inner, back + 2, top)] + [(x + w / 2 + inner * math.cos(t), back + 2, spring + inner * math.sin(t)) for t in turn] + [(x + w / 2 - inner, back + 2, top)]
    s.face(edge)
    return s.done()


def light_up(piece, layout):
    """The floor is cleared: the arch is full of light, the steps catch it."""
    for slot, col, glow in ((DOOR, P.DOOR_LIT, 1.3), (TREADS, P.CAP, 0.28)):
        at = next(i for i, m in enumerate(piece.data.materials) if m.name == slot)
        piece.data.materials[at] = kit.hue(col, glow=glow, mottle=0.06, worn=0.2, vary=0)
