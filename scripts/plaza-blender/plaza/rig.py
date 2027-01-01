"""The runway's big screen: its frame on a truss of steel tubes, the lamps
over the stage, a curtain under it and a stack of speakers on either side.
What the screen shows is live (plaza-scene.ts drawLED)."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import THING

from . import palette as P
from .boxes import box, drawn, plate

DEEP = 9       # px of ground between a truss's near and far tubes
CANS = 6       # lamps over the stage (drawLED lights them)


def rig(key):
    """`key`: the screen's x0, y0, x1, y1 and the foot line's y; its top left
    corner is the anchor."""
    x0, y0, x1, y1, floor = (int(v) for v in key.split(":")[1:])
    wide, tall, foot = x1 - x0, y1 - y0, floor - y0
    s = kit.Shape("rig", 4)
    truss(s, wide, foot)
    screen(s, wide, tall, foot)
    curtain(s, wide, tall, foot)
    for i in range(CANS):
        can(s, 30 + i * (wide - 60) / (CANS - 1), foot)
    for x in (-70, wide + 30):
        speakers(s, x, foot)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def steel(color=P.TRUSS):
    return kit.hue(color, second=P.TRUSS_LIT, rough=0.35, mottle=0.06, bump=0.02, worn=0.2, vary=0)


def truss(s, wide, foot):
    at = lambda x, py, back: drawn(x, py, foot, back)
    rod = lambda a, b, r: s.tube([at(*a), at(*b)], r, 8)
    s.use(steel())
    for x in (-24, wide + 10):
        for back in (DEEP, 0):
            for u in (x, x + 14):
                rod((u, -36, back), (u, foot, back), 0.022)
            n = 14
            for k in range(n):
                a, b = (-34 + (foot + 28) * j / n for j in (k, k + 1))
                rod((x + 14 * (k % 2), a, back), (x + 14 * (1 - k % 2), b, back), 0.011)
        box(s, (x - 7, x + 21), (foot - DEEP - 5, foot + 2), (0, 3.5), 0.8)
    for back in (DEEP, 0):
        for py in (-34, -20):
            rod((-27, py, back), (wide + 27, py, back), 0.023)
        n = round((wide + 44) / 14)
        for k in range(n):
            x = -22 + k * (wide + 44) / n
            rod((x, -34 + 14 * (k % 2), back), (x + (wide + 44) / n, -20 - 14 * (k % 2), back), 0.011)


def screen(s, wide, tall, foot):
    frame = kit.hue(P.SCREEN_RIM, rough=0.4, mottle=0.04, bump=0.02, worn=0.3, vary=0)
    plate(s.use(kit.hue("#0b0b16", rough=0.3, worn=0, vary=0)), (-4, wide + 4), (-4, tall + 4), foot, 3, 5, 0.5)
    s.use(frame)
    plate(s, (-7, wide + 7), (-7, 0), foot, 1, 7, 1.2)
    plate(s, (-7, wide + 7), (tall, tall + 7), foot, 1, 7, 1.2)
    plate(s, (-7, 0), (-7, tall + 7), foot, 1, 7, 1.2)
    plate(s, (wide, wide + 7), (-7, tall + 7), foot, 1, 7, 1.2)
    s.use(steel("#8d93ad"))
    for x in (-3.5, wide + 3.5):
        for py in (-3.5, tall + 3.5):
            s.ball(drawn(x, py, foot, 0.6), 0.016, (1, 0.5, 1), 2)


def curtain(s, wide, tall, foot):
    """Velvet in folds from the screen's foot to the floor."""
    x = np.linspace(0, wide, wide * 2 + 1)
    fold = 1.9 * np.cos(x / 9 * math.tau) + 0.6 * np.cos(x / 23 * math.tau + 1)
    rows = [[drawn(u, py + (0 if py < foot - 2 else 0.5 * f), foot, 5 - f * k) for u, f in zip(x, fold)] for py, k in ((tall + 5, 0.35), (tall + 14, 0.8), (foot - 1, 1.0))]
    s.use(kit.hue(P.VELVET, second=P.VELVET_DEEP, rough=0.9, mottle=0.05, grain=40, bump=0.08, worn=0, vary=0)).sheet(rows[::-1])


def can(s, x, foot):
    """A lamp in its yoke, tipped down at the stage; its lens is at (x, -12)."""
    lens, tail = np.array(drawn(x, -12, foot, -7)), np.array(drawn(x, -19, foot, 3))
    s.use(steel()).tube([drawn(x, -20, foot, 0), tuple(tail)], 0.018, 6)
    way = (lens - tail) / np.linalg.norm(lens - tail)
    s.use(kit.hue("#33354c", rough=0.4, mottle=0.04, worn=0.3, vary=0))
    s.tube([tuple(tail + way * k) for k in (-0.02, 0.0, 0.05, 0.11, 0.155)], [0.03, 0.062, 0.078, 0.088, 0.092], 20)
    s.use(kit.hue("#a9a6bd", second="#8683a4", rough=0.2, mottle=0.05, worn=0, vary=0)).tube([tuple(tail + way * k) for k in (0.150, 0.158)], [0.066, 0.064], 20)


def speakers(s, x, foot):
    """Two cabinets, one on the other: a big cone, a small one, a horn."""
    black = kit.hue("#3a3b50", second="#2c2d40", rough=0.6, mottle=0.05, grain=40, bump=0.10, worn=0.25, vary=0)
    for top, low, drivers in ((foot - 120, foot - 61, ((24, 15),)), (foot - 59, foot, ((17, 15), (45, 7.5)))):
        box(s.use(black), (x, x + 40), (foot - 16, foot - 1), (foot - 1 - low + 0.5, foot - 1 - top), 2.0)
        for down, r in drivers:
            cone(s, x + 20, top + down, r, foot)
        if len(drivers) == 1:
            box(s.use(kit.hue("#23243a", rough=0.5, worn=0, vary=0)), (x + 9, x + 31), (foot - 1.5, foot - 0.2), (foot - 1 - (top + 52), foot - 1 - (top + 43)), 0.5)


def cone(s, x, py, r, foot):
    """A driver that looks at us: its ring, its cone, its cap."""
    from game_view import UNIT
    s.move(drawn(x, py, foot, 1), (math.pi / 2, 0, 0))
    u = r / UNIT
    s.use(kit.hue("#7d82a0", rough=0.35, worn=0.2, vary=0)).lathe([(u * 1.06, -0.01), (u * 1.06, 0.018), (u * 0.90, 0.022), (u * 0.88, 0.0)], 36, close=False)
    s.use(kit.hue("#4b4d68", rough=0.5, mottle=0.03, worn=0, vary=0)).lathe([(u * 0.90, 0.004), (u * 0.80, 0.014), (u * 0.70, 0.004), (u * 0.28, -0.040)], 36, close=False)
    s.use(kit.hue("#8a8fae", rough=0.35, worn=0, vary=0)).ball((0, 0, -0.030), u * 0.34, (1, 1, 0.6), 3)
    s.move()
