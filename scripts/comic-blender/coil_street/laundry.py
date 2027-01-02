"""Auntie Rinse's laundry: a low copper vault, three drums turning behind
round glass, a striped awning, the door on the street's side."""
import math

import trailkit  # noqa: F401
import houses
import kit
from coilworks import palette as P
from coilworks.town import hoop, insulator
from houses import Make, Size
from kinds import THING
from kit import Shape, hue
from lantern_yard.lamps import glow

from .views import PANEL

UNIT, ROW, WIDE = 2800, 660, 560
SIZE = Size(1.90, 1.0, 1.02, 0.52, vault=True)
DRUMS, DRUM_UP, DRUM = (-0.61, -0.15, 0.30), 0.44, 0.185
DOOR = 0.70
WASH = ("#5f8ae0", "#efbf45", "#f1ede4", "#d9594c", "#5f8ae0")
CIRCLE = [math.tau * i / 40 for i in range(40)]


def drum(s, x, front, lit, seed):
    """Its steel ring, the washing heaped wet at its foot, the glass's gleam."""
    ring = lambda r, y: lambda a: (x + r * math.cos(a), y, DRUM_UP + r * math.sin(a))
    hoop(s.use(P.steel(1)), ring(DRUM * 1.10, front - 0.045), 0.030, 40, 10)
    hoop(s.use(P.steel(2)), ring(DRUM * 0.97, front - 0.055), 0.010, 40, 6)
    for i in range(8):
        a = math.tau * (i + 0.5) / 8
        s.use(P.copper()).ball((x + DRUM * 1.10 * math.cos(a), front - 0.076, DRUM_UP + DRUM * 1.10 * math.sin(a)), 0.012, (1, 0.6, 1), 1)
    back = P.lit("#ffb65a", 0.60) if lit else hue("#1f2750", second="#2c3666", rough=0.2, worn=0, vary=0)
    s.use(back).slab([(x + DRUM * math.cos(a), DRUM_UP + DRUM * math.sin(a)) for a in CIRCLE], front - 0.030, front - 0.018)
    for k in range(11):
        a = math.pi * (1.10 + 0.80 * (k % 6) / 5)
        r = DRUM * (0.70 if k < 6 else 0.42)
        s.use(P.plain(WASH[(k * 2 + seed) % 5], second=WASH[(k * 2 + seed) % 5])).ball((x + r * math.cos(a), front - 0.040, DRUM_UP + r * math.sin(a)), DRUM * 0.27, (1.2, 0.30, 0.85), 3, 0.28)
    s.use(P.lit("#dfeaff", 0.9 if lit else 0.35)).tube([(x + DRUM * 0.78 * math.cos(a), front - 0.066, DRUM_UP + DRUM * 0.78 * math.sin(a)) for a in (2.0, 2.15, 2.3, 2.45, 2.6)], 0.008, 5)


def vent(s, front):
    """The big round louver the steam goes out by, over the awning."""
    up, r = SIZE.wall + 0.20, 0.17
    hoop(s.use(P.copper()), lambda a: (r * math.cos(a), front - 0.02, up + r * math.sin(a)), 0.022, 40, 10)
    s.use(P.steel(2)).slab([(r * math.cos(a), up + r * math.sin(a)) for a in CIRCLE], front - 0.012, front + 0.004)
    s.use(P.steel(1))
    for i in range(5):
        z = (i - 2) * 0.062
        s.box((0, front - 0.028, up + z), (1.86 * math.sqrt(r * r - z * z), 0.030, 0.020), 0.004, (0.5, 0, 0))


def stand(lit):
    away = PANEL.away_at(ROW)
    k = WIDE * away / PANEL.focal / SIZE.wide
    x, y = PANEL.spot(UNIT, away)
    s = Shape("laundry", 5)
    metal, dark = (hue(c, second=d, rough=0.45, metal=0.25, mottle=0.20, worn=0.4, vary=0.03) for c, d in (P.ROOFS["patina"], P.ROOFS["patina"][::-1]))
    wall = hue("#8e96ba", second="#a8b0cf", mottle=0.22, grain=14, bump=0.3, worn=0.35, vary=0)
    make = Make(wall=wall, trim=P.copper(True), roof=metal, ridge=dark, door=P.plain("#d9a842", second="#b3832e"), glass=P.dark_glass(), boards=0)
    houses.house(s, SIZE, make)
    front = -SIZE.deep / 2
    s.use(P.copper(True)).box((0, front - 0.02, SIZE.wall), (SIZE.wide + 0.10, 0.07, 0.065), 0.012)
    s.use(P.steel(2)).box((0, front - 0.012, 0.05), (SIZE.wide, 0.05, 0.10), 0.010)   # the plinth
    for i, at in enumerate(DRUMS):
        drum(s, at, front, lit, i)
    houses.door(s, SIZE, make, DOOR, 0.27, 0.66)
    houses.awning(s, SIZE, 0, 0.98, SIZE.wide + 0.04, 0.24, ("#e9b944", "#f2e8d2"))
    vent(s, front)
    px = -SIZE.wide / 2 - 0.02
    s.use(P.copper()).tube([(px, front - 0.02, 0.62), (px, front - 0.02, 1.36)], 0.036, 12)
    insulator(s, px, front - 0.02, 1.36, 0.062, 2, core=True)
    kit.stand(s.mesh(), (x, y - front * k, 0), k, index=THING)
    if lit:
        glow((x, y - 0.75, 0.55 * k), 26, P.BULB, 0.25)
