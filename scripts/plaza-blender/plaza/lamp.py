"""A lamp post of cast iron: a stepped foot, a fluted post and a lantern of
amber glass with its flame inside, by day too. The light it throws by night
is live (plaza-scene.ts)."""
import math

import plazakit  # noqa: F401
import kit
from game_view import UP, UNIT, place
from kit import Shape

from . import palette as P
from .standing import on_the_ground
from .turned import turned

FLAT = 0.65
LANTERN = 0.42  # its depth to its width: shallow, so the roof leaves the glass in sight


def lamp(_key):
    on_the_ground(lamp_mesh(), 0.022)


def lamp_mesh():
    s = Shape("lamp")
    round_ = lambda *rows, flat=FLAT, **how: turned(s, [(r, r * flat, up) for r, up in rows], n=40, **how)
    iron = kit.hue(P.IRON, second=P.IRON_LIT, rough=0.35, mottle=0.05, grain=20, bump=0.08, worn=0.5, vary=0)
    s.use(iron)
    # As slim as ever: a post 6 px across with its line, for players pass behind it.
    round_((0.1, 0), (9.6, 0), (9.6, 3.4), (8.9, 4.2), (6.2, 5.2), (5.4, 8), (4.4, 13), (3.4, 18), (2.9, 21), (4.0, 22.5), (4.0, 24), (2.6, 25.5))
    round_((2.5, 25), (2.3, 72), flutes=(6, 0.22, 26, 71))
    round_((2.4, 48), (4.1, 49.2), (4.1, 51), (2.4, 52.2))
    round_((2.4, 66), (3.6, 67.5), (3.6, 69), (2.6, 70.5), (2.8, 73), (6.0, 75.5), (7.2, 77), (7.2, 79), (0.1, 79.4), flat=LANTERN)
    # Two scrolls carry the lantern's floor.
    for side in (-1, 1):
        s.tube([(side * x / UNIT, -0.01, up / UP) for x, up in ((2.2, 62), (4.6, 62.8), (6.6, 65.4), (7.0, 69.6), (6.0, 74.5))], 0.0065, 7)
    # The lantern: panes that lean out, their bars, a hipped roof, a ball on it.
    glass = lambda color, glow: s.use(kit.hue(color, rough=0.3, mottle=0.04, grain=4, bump=0.0, worn=0, vary=0, glow=glow))
    glass("#ffc766", 0.35)
    round_((6.0, 79), (8.9, 104), (0.1, 104.2), flat=LANTERN)
    glass("#ffdf96", 0.55).ball((0, -0.030, 90 / UP), 0.062, (0.78, 0.34, 1.55), 3)
    glass("#fff6d2", 0.90).ball((0, -0.042, 89 / UP), 0.036, (0.70, 0.34, 1.60), 3)
    s.use(iron)
    for a in (-math.pi / 2, 0.06, math.pi - 0.06):
        bar = lambda r, up: tuple(float(v) for v in place(r * math.cos(a), -r * LANTERN * math.sin(a), up))
        s.tube([bar(6.4, 78.5), bar(9.3, 104.5)], 0.0085, 6)
    round_((0.1, 103.6), (11.2, 103.6), (11.6, 104.6), (11.2, 105.6), (9.4, 106.6), (7.6, 109.4), (4.6, 111.6), (2.0, 112.4), (1.6, 113.2), (0.1, 113.3), flat=LANTERN)
    s.ball((0, 0, 113.9 / UP), 0.022, (1, 1, 1), 3)
    return s.mesh()
