"""The teahouse's far wall, bay by bay, and the boards overhead. Each bay is
where today's stands: screens, the tea shelf, the alcove, the way out."""
import math

import trailkit  # noqa: F401
import kit
from gardens import palette as P
from gardens.masonry import wood
from kinds import THING
from kit import Shape, hue

from .views import AWAY, BAY, CEILING, FLOOR, LINTEL, UNIT, to, up

BAYS = "sssTAsssDsss"  # s a screen, T the tea shelf, A the alcove, D the door
BOARDS = 546  # where a screen ends and its boarded foot begins
WIDE = (BAY - 30) * UNIT


def middle(i):
    return to((i + 0.5) * BAY)


def paper():
    """A screen's paper, the moon a little through it."""
    return hue("#c9c0e6", second="#e2dcf4", rough=0.8, mottle=0.16, grain=7, worn=0, vary=0, glow=0.13)


def plaster(tone=P.WALL, light=P.WALL_LIT):
    return hue(tone, second=light, mottle=0.16, grain=5, bump=0.25, worn=0, vary=0)


def screen(s, i):
    x, z0, z1 = middle(i), up(BOARDS), up(LINTEL)
    s.use(paper()).box((x, AWAY, (z0 + z1) / 2), (WIDE, 0.02, z1 - z0), 0.001)
    for k in range(5):
        thick = 0.030 if k in (0, 4) else 0.013
        s.use(wood(0)).box((x + (k / 4 - 0.5) * WIDE, AWAY - 0.022, (z0 + z1) / 2), (thick, 0.026, z1 - z0), 0.003)
        s.box((x, AWAY - 0.023, z0 + k / 4 * (z1 - z0)), (WIDE, 0.026, thick), 0.003)
    for k in range(4):
        h = z0 / 4
        s.use(wood(k % 2)).box((x, AWAY - 0.012 + 0.003 * (k % 2), (k + 0.5) * h), (WIDE, 0.035, h - 0.006), 0.005)


def niche(s, i, deep, tone=P.WALL, light=P.WALL_LIT):
    """A bay set back into the wall."""
    x, z = middle(i), up(LINTEL)
    s.use(plaster(tone, light)).box((x, AWAY + deep, z / 2), (WIDE + 0.06, 0.03, z), 0.002)
    for side in (-1, 1):
        s.box((x + side * (WIDE / 2 + 0.015), AWAY + deep / 2, z / 2), (0.03, deep, z), 0.002)
    s.box((x, AWAY + deep / 2, z + 0.015), (WIDE + 0.06, deep + 0.06, 0.03), 0.002)


def jar(s, x, y, z, r, tall, colour, lidded):
    glaze = hue(colour, second="#e8dcf4", rough=0.25, mottle=0.12, worn=0.1, vary=0)
    if lidded:
        s.use(glaze).lathe([(r * 0.8, 0), (r, tall * 0.1), (r, tall * 0.8), (r * 0.85, tall * 0.9)], 18, (x, y, z))
        s.use(wood(1)).lathe([(r * 0.95, tall * 0.88), (r * 0.95, tall), (r * 0.3, tall * 1.02), (r * 0.25, tall * 1.12)], 18, (x, y, z))
        s.use(hue("#e8dfc8", worn=0.1, vary=0)).box((x, y - r * 0.96, z + tall * 0.45), (r * 0.9, r * 0.12, tall * 0.34), 0.001)
    else:
        s.use(glaze).lathe([(r * 0.45, 0), (r * 0.5, tall * 0.12), (r * 0.9, tall * 0.5), (r, tall), (r * 0.9, tall), (r * 0.75, tall * 0.5), (r * 0.1, tall * 0.25)], 18, (x, y, z), close=False)


def tea_shelf(s, i):
    niche(s, i, 0.20)
    x = middle(i)
    tones = ("#8a78c8", "#b85a48", "#c89a58", "#5a86a8", "#a86a90")
    for shelf, row in enumerate((LINTEL + 122, LINTEL + 236)):
        z = up(row)
        s.use(wood(1)).box((x, AWAY + 0.09, z - 0.014), (WIDE - 0.01, 0.17, 0.028), 0.005)
        for side in (-1, 1):
            s.use(wood(0)).box((x + side * 0.24, AWAY + 0.12, z - 0.055), (0.022, 0.09, 0.055), 0.004)
        for k in range(5):
            tall = (k + shelf) % 5 == 4 or (shelf and k in (1, 2))
            jar(s, x + (k - 2) * 0.112, AWAY + 0.09, z, 0.036 if tall else 0.034, 0.105 if tall else 0.046, tones[(k * 2 + shelf) % 5], tall)


def alcove(s, i):
    """A hanging scroll over a raised sill: the moon's ring, and a small round
    cat under it."""
    niche(s, i, 0.24, "#8f80b4", "#a698c6")
    x, y, sill = middle(i), AWAY + 0.212, up(FLOOR - 44)
    s.use(wood(1)).box((x, AWAY + 0.10, sill / 2), (WIDE, 0.26, sill), 0.008)
    z0, z1, w = up(LINTEL + 304), up(LINTEL + 34), 136 * UNIT
    s.use(hue("#5a72a8", second="#6f86b8", mottle=0.2, worn=0, vary=0)).box((x, y, (z0 + z1) / 2), (w, 0.008, z1 - z0), 0.001)
    s.use(hue("#ddd6ec", second="#eee9f6", mottle=0.12, worn=0, vary=0)).box((x, y - 0.006, (z0 + z1) / 2), (112 * UNIT, 0.006, 192 * UNIT), 0.001)
    for z in (z0, z1):
        s.use(wood(0)).tube([(x - w * 0.58, y - 0.008, z), (x + w * 0.58, y - 0.008, z)], 0.013, 10)
    s.tube([(x - w * 0.4, y, z1), (x, y, z1 + 0.07), (x + w * 0.4, y, z1)], 0.004, 5)
    brush = s.use(hue("#2e2548", worn=0, vary=0, mottle=0.1))
    y -= 0.011
    top = (z0 + z1) / 2
    ring = [0.5 + 5.5 * k / 26 for k in range(27)]
    brush.tube([(x + 0.030 + 0.062 * math.cos(a), y, top + 0.095 + 0.062 * math.sin(a)) for a in ring], [0.004 + 0.005 * math.sin(k / 26 * math.pi) for k in range(27)], 6)
    cat = (x - 0.018, y, top - 0.125)
    s.ball(cat, 0.056, (1.05, 0.06, 0.85), 3)
    for side in (-1, 1):
        s.add([(cat[0] + side * 0.048, y - 0.003, cat[2] + 0.018), (cat[0] + side * 0.046, y - 0.003, cat[2] + 0.072), (cat[0] + side * 0.010, y - 0.003, cat[2] + 0.044)][::side], [(0, 1, 2)])
    s.tube([(cat[0] + 0.046, y, cat[2] - 0.028), (cat[0] + 0.095, y, cat[2] - 0.022), (cat[0] + 0.105, y, cat[2] + 0.03), (cat[0] + 0.090, y, cat[2] + 0.045)], [0.008, 0.008, 0.007, 0.003], 7)
    jar(s, x + 0.20, AWAY + 0.08, sill, 0.030, 0.10, "#6f86b8", False)


def door(s, i):
    """The way out: its sill of stone, its cloth in three."""
    x, top = middle(i), up(LINTEL)
    s.use(hue("#a8a2cc", second="#c8c2e2", mottle=0.2, worn=0.4)).box((x, AWAY - 0.03, 0.012), (WIDE + 0.03, 0.26, 0.05), 0.012)
    w = WIDE / 3
    s.use(hue("#a03a63", second="#b34a72", mottle=0.12, worn=0.1, vary=0))
    for k in range(3):
        rows = []
        for v in (0, 0.33, 0.66, 1):
            rows.append([(x - WIDE / 2 + w * (k + u) + 0.004 * (1 - 2 * u), AWAY - 0.01 - 0.010 * k - 0.016 * v * (1 + (k % 2)) - 0.008 * v * (u in (0.25, 0.75)), top - 0.225 * v) for u in (0, 0.25, 0.5, 0.75, 1)])
        s.sheet(rows[::-1], both=True)


def frame(s):
    s.use(wood(1)).box((0, AWAY + 0.09, -0.04), (12.4 * BAY * UNIT, 0.36, 0.09), 0.004)  # the boards it stands on
    high = up(CEILING)
    s.use(plaster()).box((0, AWAY + 0.02, (high + up(LINTEL)) / 2 + 0.1), (12.4 * BAY * UNIT, 0.05, high - up(LINTEL) + 0.2), 0.002)
    for i in range(13):
        s.use(wood(0)).box((to(i * BAY), AWAY - 0.01, high / 2), (30 * UNIT, 0.11, high + 0.1), 0.010)
    for row, tall, out in ((LINTEL - 9, 22, 0.13), (CEILING - 10, 32, 0.18)):
        s.use(wood(1)).box((0, AWAY - 0.01, up(row)), (12.2 * BAY * UNIT, out, tall * UNIT), 0.010)


def ceiling(s):
    """Boards over dark beams that run toward us."""
    z, near = up(CEILING - 26), 3.0
    s.use(hue("#1c1430", worn=0, vary=0)).box((0, AWAY - 1.6, z + 0.11), (12.4 * BAY * UNIT, 4.2, 0.02), 0.001)
    for k in range(24):
        y = AWAY - (k + 0.5) * (AWAY - near) / 24
        s.use(wood(k % 2)).box((0, y, z + 0.075), (12.2 * BAY * UNIT, (AWAY - near) / 24 - 0.006, 0.02), 0.003)
    for i in range(13):
        s.use(wood(0)).box((to(i * BAY), (AWAY + near) / 2, z + 0.03), (0.075, AWAY - near, 0.09), 0.010)


def stand():
    s = Shape("teahouse-wall", 14)
    build = {"s": screen, "T": tea_shelf, "A": alcove, "D": door}
    for i, kind in enumerate(BAYS):
        build[kind](s, i)
    frame(s)
    ceiling(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
