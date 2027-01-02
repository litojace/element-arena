"""The tube signs, in pictures only: a dark board on iron legs, a glass tube
round it, glass marks before it. (depot.neon is the trail map's, for one
parapet; its marks are used here.)"""
import math

import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.depot import bolt_sign, cup_sign, gear_sign, tram_sign
from kinds import LAMP, THING
from kit import Shape
from lantern_yard.lamps import glow

from .views import BACK, CAP, PANEL, up

VIOLET = "#b274ff"


def star_sign(k):
    return [[((0.40 if i % 2 == 0 else 0.17) * k * math.sin(i * math.pi / 5), (0.40 if i % 2 == 0 else 0.17) * k * math.cos(i * math.pi / 5)) for i in range(11)]]


# Its middle, how wide, its rows, the tube round it, its marks.
SIGNS = ((652, 505, 240, 418, P.PINK, ((bolt_sign, P.AMBER), (tram_sign, P.PINK))),
         (1422, 224, 280, 424, P.AMBER, ((cup_sign, P.PINK),)),
         (2448, 410, 262, 424, P.CYAN, ((gear_sign, P.AMBER), (bolt_sign, P.CYAN))),
         (2907, 318, 252, 424, VIOLET, ((star_sign, P.PINK), (star_sign, VIOLET))))


def sign(unit, wide, top, foot, frame, marks):
    s = Shape("neon-sign", round(unit))
    u = BACK / PANEL.focal
    x, y = PANEL.spot(unit, BACK + 0.12)
    z0, z1, cap = up(foot), up(top), up(CAP)
    w, tall = wide * u, z1 - z0
    s.use(P.iron())
    for side in (-0.34, 0.34):
        s.tube([(x + side * w, y, cap - 0.02), (x + side * w, y, z0 + 0.05)], 0.035, 8)
        s.tube([(x + side * w, y + 0.5, cap - 0.02), (x + side * w, y + 0.05, z0 + tall * 0.7)], 0.024, 6)
    s.use(P.plain("#20233f")).box((x, y, z0 + tall / 2), (w, 0.14, tall), 0.05)
    s.use(P.steel(2))
    for z in (z0, z1):
        s.box((x, y, z), (w + 0.06, 0.18, 0.045), 0.012)
    for side in (-1, 1):
        s.box((x + side * w / 2, y, z0 + tall / 2), (0.045, 0.18, tall), 0.012)
    front, r = y - 0.11, 0.085
    a, b, c, d = x - w / 2 + 0.10, x + w / 2 - 0.10, z0 + 0.10, z1 - 0.10
    corner = lambda cx, cz, t0: [(cx + r * math.cos(t0 + i * math.pi / 10), front, cz + r * math.sin(t0 + i * math.pi / 10)) for i in range(6)]
    round_it = corner(b - r, d - r, 0) + corner(a + r, d - r, math.pi / 2) + corner(a + r, c + r, math.pi) + corner(b - r, c + r, 1.5 * math.pi)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = Shape("neon-glass", round(unit))
    s.use(P.lit(frame, 1.35)).tube(round_it + round_it[:1], 0.021, 8)
    pitch = min(tall * 0.98, w * 0.44)
    for i, (paths, colour) in enumerate(marks):
        at = x + (i - (len(marks) - 1) / 2) * pitch
        s.use(P.lit(colour, 1.35))
        for path in paths(tall * 0.86):
            s.tube([(at + p, front - 0.02, z0 + tall / 2 + q) for p, q in path], 0.022, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)
    glow((x, y - 1.0, z0 + 0.15), 22 + 18 * w, frame, 0.5)
    glow((x, y - 6.5, 1.5), 130 + 60 * w, frame, 0.5)         # and what it throws on the wet


def stand():
    for spec in SIGNS:
        sign(*spec)
