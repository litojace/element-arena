"""A lamp post of cast iron: a stepped foot, a fluted post and a lantern of
warm glass. Its light by night is live (its `glow` in the manifest)."""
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
    on_the_ground(lamp_mesh(), 0.024)


def lamp_mesh():
    s = Shape("lamp")
    round_ = lambda *rows, flat=FLAT, **how: turned(s, [(r, r * flat, up) for r, up in rows], n=40, **how)
    iron = kit.hue(P.IRON, second=P.IRON_LIT, rough=0.35, mottle=0.05, grain=20, bump=0.08, worn=0.5, vary=0)
    s.use(iron)
    round_((0.1, 0), (9.8, 0), (9.8, 5), (9.2, 6), (7.4, 6.6), (7.0, 9), (6.6, 15), (4.8, 20), (3.8, 24), (5.4, 26), (5.4, 28), (3.6, 30))
    round_((3.5, 29), (3.0, 72), flutes=(7, 0.22, 30, 71))
    round_((3, 50), (4.6, 51.5), (4.6, 53.5), (3, 55))
    round_((3, 64), (4.8, 66.5), (4.8, 68), (3.2, 70), (3.2, 73), (6.6, 75.5), (7.4, 77), (7.4, 79), (0.1, 79.4), flat=LANTERN)
    # Two scrolls carry the lantern's floor.
    for side in (-1, 1):
        s.tube([(side * x / UNIT, -0.01, up / UP) for x, up in ((3, 60), (6.2, 61.5), (8.4, 65), (8.2, 70), (6.6, 74.5))], 0.0095, 7)
    # The lantern: panes that lean out, their bars, a hipped roof, a ball on it.
    s.use(kit.hue("#ffe08f", second="#ffc65e", rough=0.3, mottle=0.10, grain=4, bump=0.0, worn=0, vary=0, glow=0.55))
    round_((6.0, 79), (8.9, 104), (0.1, 104.2), flat=LANTERN)
    s.use(iron)
    for a in (-math.pi / 2, 0.06, math.pi - 0.06):
        bar = lambda r, up: tuple(float(v) for v in place(r * math.cos(a), -r * LANTERN * math.sin(a), up))
        s.tube([bar(6.4, 78.5), bar(9.3, 104.5)], 0.0085, 6)
    round_((0.1, 103.6), (11.2, 103.6), (11.6, 104.6), (11.2, 105.6), (9.4, 106.6), (7.6, 109.4), (4.6, 111.6), (2.0, 112.4), (1.6, 113.2), (0.1, 113.3), flat=LANTERN)
    s.ball((0, 0, 114.6 / UP), 0.024, (1, 1, 1), 3)
    return s.mesh()
