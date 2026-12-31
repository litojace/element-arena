"""A lamp post of cast iron: a stepped foot, a fluted post and a lantern of
warm glass. Its light by night is live (its `glow` in the manifest)."""
import math

import plazakit  # noqa: F401
import kit
from game_view import UP, UNIT
from kit import Shape

from . import palette as P
from .standing import on_the_ground
from .turned import turned

FLAT = 0.65


def lamp(_key):
    on_the_ground(lamp_mesh(), 0.034)


def lamp_mesh():
    s = Shape("lamp")
    round_ = lambda *rows, **how: turned(s, [(r, r * FLAT, up) for r, up in rows], n=40, **how)
    iron = kit.hue(P.IRON, second=P.IRON_LIT, rough=0.35, mottle=0.05, grain=20, bump=0.08, worn=0.5, vary=0)
    s.use(iron)
    round_((0.1, 0), (9.4, 0), (9.4, 4), (8.8, 6), (8.2, 8), (7.8, 13), (5.6, 19), (4.4, 24), (5.4, 26), (5.4, 28), (3.6, 30))
    round_((3.5, 29), (3.0, 72), flutes=(7, 0.22, 30, 71))
    round_((3, 50), (4.6, 51.5), (4.6, 53.5), (3, 55))
    round_((3, 70), (5.4, 73), (5.4, 75), (3.4, 77), (4.4, 79), (9.4, 82), (10.2, 83.5), (10.2, 85), (0.1, 85.6))
    # The lantern: a small floor, four panes that lean out, a hipped roof.
    glass = kit.hue("#ffe9ae", second="#ffd987", rough=0.3, mottle=0.05, bump=0.0, worn=0, vary=0, glow=0.30)
    s.use(glass)
    round_((6.3, 85), (8.6, 103), (0.1, 103.4))
    s.use(iron)
    for i in range(6):
        a = (i + 0.5) * math.tau / 6
        foot, head = 6.8, 9.2
        s.tube([(foot * math.cos(a) / UNIT, foot * math.sin(a) / UNIT, 84.5 / UP), (head * math.cos(a) / UNIT, head * math.sin(a) / UNIT, 104 / UP)], 0.0095, 6)
    round_((0.1, 102.4), (11.4, 102.4), (11.8, 104), (11, 105), (8.6, 108.4), (4.8, 111.6), (3.4, 112.8), (3.2, 113.6), (1.4, 113.8), (1.8, 114.4), (1.1, 115.0), (0.1, 115.2))
    return s.mesh()
