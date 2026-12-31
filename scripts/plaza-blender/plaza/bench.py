"""A park bench: oiled slats on two frames of cast iron with curled arms."""
import math

import plazakit  # noqa: F401
import kit
from game_view import UP, UNIT
from kit import Shape

from . import palette as P
from .standing import on_the_ground

HALF = 40 / UNIT  # half its length


def curl(cx, cz, r, start, turns, n=14):
    """A flat spiral in the frame's plane (y, z)."""
    return [(cx + r * (1 - 0.55 * i / n) * math.cos(start + turns * math.tau * i / n), cz + r * (1 - 0.55 * i / n) * math.sin(start + turns * math.tau * i / n)) for i in range(n + 1)]


def bench(_key):
    s = Shape("bench")
    u = 1 / UP
    iron = kit.hue(P.IRON, second=P.IRON_LIT, rough=0.45, mottle=0.08, bump=0.08, worn=0.5, vary=0)
    slats = [kit.hue(c, second=P.WOOD_DARK, wood=True, mottle=0.10, bump=0.5, worn=0.45, vary=0) for c in (P.WOOD, "#c28d59", "#ae7946")]
    worn = kit.hue("#dcaa72", second="#c28d59", wood=True, mottle=0.10, bump=0.5, worn=0.5, vary=0)
    seat, front, back = 16 * u, -0.075, 0.155
    s.use(iron)
    for x in (-HALF + 0.035, HALF - 0.035):
        rod = lambda pts, r=0.0175: s.tube([(x, y, z) for y, z in pts], r, 8)
        rod([(front - 0.015, 0.0), (front + 0.005, seat * 0.5), (front + 0.01, seat - 0.01)])
        rod([(back + 0.03, 0.0), (back + 0.01, seat * 0.6), (back - 0.01, seat), (back + 0.046, 32 * u)])
        rod([(front, seat - 0.012), (back, seat - 0.012)])
        rod([(front + 0.012, seat - 0.01), (front - 0.012, seat + 0.085), (front + 0.03, seat + 0.115), (back + 0.02, seat + 0.125)])
        rod(curl(front + 0.012, seat + 0.084, 0.030, 1.8, 1.1), 0.014)
        for y in (front - 0.015, back + 0.03):
            s.box((x, y, 0.012), (0.056, 0.050, 0.024), 0.006)
    # The seat is lighter, worn by sitting; a clear gap parts it from the back.
    for i in range(3):
        s.use(worn).box((0, front + 0.012 + i * 0.074, seat + 0.012), (2 * HALF, 0.064, 0.030), 0.009)
    lean = math.atan2(0.050, 28 * u - seat)
    for i in range(2):
        z = seat + 0.108 + i * 0.082
        s.use(slats[(i + 1) % 3]).box((0, back - 0.030 + (z - seat) * math.tan(lean), z), (2 * HALF, 0.026, 0.060), 0.009, (-lean, 0, 0))
    on_the_ground(s.mesh(), 0.042)
