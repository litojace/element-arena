"""The town's tall houses past the parapet, half their windows lit in the
signs' colors in the west, few in the east. The middle stays low: the Ring
stands there, in the sky's own picture."""
import random

import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import THING
from kit import Shape, hue

from .signs import VIOLET
from .views import PANEL, up

LIGHTS = (P.PINK, P.CYAN, P.GLASS_LIT, VIOLET)
ROWS = ((62.0, 250, 0.55), (46.0, 165, 0.9))              # how far, how tall over the horizon at most, how bright
WINDOW = (10, 14)


def tower(s, unit, wide, tall, away, bright, lit, r):
    u = away / PANEL.focal
    x, y = PANEL.spot(unit + wide / 2, away)
    top, foot, w = up(504 - tall, away), up(560, away), wide * u
    s.use(hue(r.choice(("#4a4070", "#40406c", "#54466e")), second="#5d5684", rough=0.7, mottle=0.2, worn=0.2, vary=0)).box((x, y, (top + foot) / 2), (w, w * 0.8, top - foot), 0.02)
    s.use(P.steel(2)).box((x, y, top), (w + 6 * u, w * 0.8 + 6 * u, 7 * u), 0.01)
    if r.random() < 0.45:                                   # what stands on its roof
        s.use(P.copper(True)).box((x - w * 0.2, y, top + 11 * u), (w * 0.3, w * 0.3, 20 * u), 0.01)
    if r.random() < 0.55:
        s.use(P.iron()).tube([(x + w * 0.2, y, top), (x + w * 0.2, y, top + r.uniform(40, 80) * u)], [1.8 * u, 0.9 * u], 6)
    front = y - w * 0.4 - 0.01
    columns, floors = max(2, int((wide - 12) // 22)), int((tall + 40) // 27)
    for i in range(columns):
        for j in range(floors):
            on = r.random() < lit
            s.use(P.lit(r.choice(LIGHTS), bright) if on else P.dark_glass())
            s.box((x + (i - (columns - 1) / 2) * 22 * u, front, top - (20 + j * 27) * u), (WINDOW[0] * u, 0.02, WINDOW[1] * u), 0.0)


def stand():
    r = random.Random(640)
    s = Shape("neon-towers", 640)
    for away, most, bright in ROWS:
        unit = -60.0
        while unit < 3640:
            wide = r.uniform(120, 235)
            middle = abs(unit + wide / 2 - 1890)
            if middle > 420:
                tall = r.uniform(0.35, 1.0) * most * min(1.0, middle / 800)
                tower(s, unit, wide, tall, away + r.uniform(-2, 2), bright, 0.42 if unit < 1800 else 0.13, r)
            unit += wide + r.uniform(6, 60)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
