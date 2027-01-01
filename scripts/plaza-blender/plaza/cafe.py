"""Volt Boba's corner: the truck with its counter, cups and menu, the board
that says what it gives, a table under a parasol. Their words are drawn on
them by the game (hub-art/gfx.ts)."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import THING

from . import palette as P
from .boxes import box, cut_out, drawn, panel, plate, spot
from .canopy import canopy, cloth
from .turned import turned

MINT, MINT_LIT, MINT_DEEP, PINK, CREAM, PLUM = "#74d2b6", "#a5ebd4", "#3f9a84", "#ff86b4", "#fff4ea", "#2a1f4c"
BOBA = (("#c9a36a", -70), ("#ff9bd2", -40), ("#8fd0ff", -10), ("#c47dff", 20))
BOLT = ((1.5, -6.5), (-4, 1), (-0.5, 1), (-2, 6.5), (4, -1.5), (0.5, -1.5))


def paint(color, **how):
    return kit.hue(color, **{"rough": 0.35, "mottle": 0.03, "bump": 0.015, "worn": 0, "vary": 0, "glow": 0.16, **how})


def chrome():
    return paint("#dfe5ee", second="#a9b2c4", rough=0.25, glow=0.05)


def shell(s):
    """The body, its stripe and sill, the cab's window, lamp and bumper."""
    plate(s.use(paint("#26233a", glow=0)), (-104, 104), (-34, -9), 0, 5, 14, 2)
    panel(s.use(paint(MINT, second=MINT_LIT)), (-116, 116), (-136, -20), 18, 0, 0, 0, 4, roof=15)
    plate(s.use(paint(MINT_LIT)), (-98, 92), (-134, -128), 0, -0.3, 1.4, 0.6)
    plate(s.use(paint(MINT_DEEP)), (-115, 115), (-30, -20), 0, -0.5, 4, 1.2)
    plate(s.use(paint(PINK)), (-116.4, 116.4), (-60, -46), 0, -1.0, 4, 0.9)
    plate(s.use(paint(CREAM)), (-116.4, 116.4), (-62.2, -60), 0, -1.1, 4, 0.5)
    panel(s.use(paint(CREAM)), (67, 113), (-125, -73), 11, 0, -0.8, 3, 1.2)
    panel(s.use(paint("#8fc7ea", second="#c9ecfb", rough=0.12)), (71, 109), (-121, -77), 8, 0, -1.4, 2, 0.6)
    cut_out(s.use(paint("#eefaff", glow=0.35)), ((77, -82), (82, -82), (97, -117), (92, -117)), 0, -1.8, 0.5)
    s.use(paint(MINT_DEEP)).tube([drawn(114, -108, 0, 0), drawn(120, -109, 0, -3)], 0.018, 8)
    panel(s, (117, 123), (-118, -104), 3, 0, -3, 2, 0.6)
    panel(s.use(chrome()), (107, 117), (-46, -33), 5, 0, -1.5, 3, 1)
    panel(s.use(paint("#fff6c8", glow=0.5)), (109, 115.4), (-44.4, -34.6), 3.2, 0, -2.2, 2, 0.8)
    panel(s.use(chrome()), (86, 118), (-29, -22), 3.4, 0, -3, 5, 1.2)
    panel(s, (-119, -92), (-29, -22), 3.4, 0, -3, 5, 1.2)
    panel(s.use(paint(PLUM, glow=0.05)), (-37, -19), (-42, -24), 9, 0, -1.4, 2, 0.6)
    cut_out(s.use(paint("#ffd84a", glow=0.3)), [(x - 28, y - 33) for x, y in BOLT], 0, -2.0, 1)
    s.use(chrome())
    for x in range(-108, 110, 12):
        if not (-92 < x < -48 or 38 < x < 82):
            s.ball(drawn(x, -42.5, 0, -0.4), 0.010, (1, 0.6, 1), 2)


def wheel(s, x):
    panel(s.use(paint("#1f5a4e", glow=0)), (x - 24, x + 24), (-45, -3), 21, 0, -0.9, 3, 1)
    panel(s.use(paint("#33364a", rough=0.8, glow=0.06)), (x - 18, x + 18), (-36, 0), 18, 0, -2, 10, 3.5, 14)
    panel(s.use(paint(CREAM)), (x - 11.5, x + 11.5), (-29.5, -6.5), 11.5, 0, -2.3, 2, 0.8, 12)
    panel(s.use(chrome()), (x - 9, x + 9), (-27, -9), 9, 0, -2.8, 2, 1.2, 12)
    for k in range(5):
        a = k / 5 * math.tau - 0.3
        s.use(paint("#6f7890", glow=0)).ball(drawn(x + 5.4 * math.cos(a), -18 + 5.4 * math.sin(a), 0, -3.0), 0.011, (1, 0.6, 1), 2)
    s.use(paint(PINK)).ball(drawn(x, -18, 0, -3.0), 0.030, (1, 0.5, 1), 3)


def cup(s, x, foot, tall, color, back, half=6.4):
    """A tumbler of boba: pearls, tea, a lid and a fat straw."""
    body = ((-half * 0.78, 0), (half * 0.78, 0), (half, -tall), (-half, -tall))
    cut_out(s.use(paint(color, rough=0.2, glow=0.24)), [(x + a, foot + b) for a, b in body], 0, back, 3)
    cut_out(s.use(paint(P.between(color, "#ffffff", 0.55), glow=0.3)), [(x + a, foot + b) for a, b in ((half * -0.72, -2), (half * -0.42, -2), (half * -0.55, -tall + 1), (half * -0.84, -tall + 1))], 0, back - 0.4, 0.5)
    s.use(paint("#3a2214", glow=0.04))
    for a, b in ((-0.45, -2.2), (0.05, -2.0), (0.5, -2.4), (-0.2, -5), (0.3, -5.2)):
        s.ball(drawn(x + a * half, foot + b, 0, back - 0.6), 0.0165 * half / 6.4, (1, 0.6, 1.2), 2)
    panel(s.use(paint("#ffffff", glow=0.3)), (x - half - 1, x + half + 1), (foot - tall - 3, foot - tall), 1.4, 0, back - 0.8, 4, 0.5, 4)
    s.use(paint(PINK, glow=0.25)).tube([drawn(x + 1, foot - tall - 2, 0, back + 1), drawn(x + 3.4, foot - tall - 12, 0, back + 1)], 0.014 * half / 6.4, 8)


def keeper(s, x, foot):
    """Who pours the tea: apron, cap and a smile."""
    panel(s.use(paint("#ff6f9a")), (x - 8, x + 8), (foot - 16, foot), 4, 0, -0.9, 3, 0.8)
    panel(s.use(paint(CREAM)), (x - 5, x + 5), (foot - 13, foot), 2, 0, -1.3, 2, 0.5)
    panel(s.use(paint("#f5ad62", glow=0.22)), (x - 7.5, x + 7.5), (foot - 29, foot - 14.5), 7, 0, -1.7, 3, 1.4, 10)
    panel(s.use(paint(PLUM, glow=0.1)), (x - 8, x + 8), (foot - 33, foot - 26), 3.4, 0, -2.2, 3, 0.8)
    panel(s.use(paint("#ffd84a", glow=0.25)), (x - 2, x + 2), (foot - 31.4, foot - 27.6), 1.9, 0, -2.6, 1, 0.3)
    s.use(paint("#1c1820", glow=0))
    for side in (-2.8, 2.8):
        s.ball(drawn(x + side, foot - 22.4, 0, -2.0), 0.012, (1, 0.5, 1.5), 2)
    s.tube([drawn(x + 2.2 * u, foot - 18.0 - 1.4 * u * u, 0, -2.1) for u in np.linspace(-1, 1, 7)], 0.0045, 5)


def window(s):
    """The serving window, lit inside, with shelves, cups on the counter."""
    panel(s.use(paint(MINT_DEEP)), (-99, 57), (-127, -67), 8, 0, -0.3, 2, 0.8)
    panel(s.use(paint("#5d4a98", second="#4a3a80", glow=0.5)), (-95, 53), (-123, -68), 5, 0, -0.5, 1, 0.3)
    plate(s.use(paint("#8a6ccc", glow=0.5)), (-92, 50), (-103, -101), 0, -0.9, 1, 0.3)
    for k in range(9):
        color = ("#ff9bd2", "#8fd0ff", "#ffd65b", "#c9a36a")[k % 4]
        panel(s.use(paint(color, glow=0.4)), (-88 + k * 15.4, -81 + k * 15.4), (-113, -103), 1.8, 0, -0.9, 1, 0.3, 4)
    keeper(s, 39, -68)
    for color, x in BOBA:
        cup(s, x, -69, 22, color, -2.2)
    box(s.use(paint(CREAM, second="#ead9c2")), (-104, 62), (-2, 9), (67, 72), 1.6)
    box(s.use(paint(PINK)), (-103, 61), (7.6, 9.6), (62, 68), 0.8)


def awning(s):
    """Stripes out over the counter, held by two rods; bulbs hang under it."""
    n, x0, x1 = 9, -116, 72
    top, rim = (-1, 146), (17, 140)
    for i in range(n):
        a, b = (x0 + (x1 - x0) * (i + d) / n for d in (0, 1))
        s.use(cloth(CREAM if i % 2 else "#ff6f9a", 0.2))
        s.sheet([[spot(a, *rim), spot(b, *rim)], [spot(a + 2, *top), spot(b + 2, *top)]], smooth=False)
        t = np.linspace(0, 1, 9)
        s.sheet([[spot(a + (b - a) * u, rim[0], rim[1] - 2 - 7.5 * math.sin(math.pi * u) ** 0.6) for u in t], [spot(a + (b - a) * u, *rim) for u in t]], both=True)
    s.use(chrome())
    for x in (-112, 66):
        s.tube([spot(x, 16, 139), spot(x, 0, 121)], 0.011, 6)
    line = [(x, 12, 126 - 3.5 * math.sin(math.pi * (x + 104) / 164)) for x in np.linspace(-104, 60, 33)]
    s.use(paint("#3a3050", glow=0)).tube([spot(*p) for p in line], 0.005, 4)
    for i, p in enumerate(line[2::4]):
        s.use(paint(("#ffe9a8", "#ffb3d1", "#bfe3ff")[i % 3], glow=0.55)).ball(spot(p[0], p[1], p[2] - 2), 0.021, (1, 1, 1.25), 2)


def roof(s):
    """The sign's board on two stems and a giant cup beside it."""
    for x in (-26, 26):
        s.use(chrome()).tube([drawn(x, -138, 0, 9), drawn(x, -154, 0, 9)], 0.022, 8)
    panel(s.use(paint("#ffd84a", glow=0.15)), (-42.5, 42.5), (-180.5, -151.5), 10, 0, 7, 5, 1.2)
    panel(s.use(paint(PLUM, glow=0.1)), (-40, 40), (-178, -154), 8, 0, 6.4, 2, 0.5)
    cup(s, 84, -143, 26, "#e7b98a", 6, 12)


def a_frame(s, half, top, low, back):
    """Two boards hinged at their top; the near one holds a slate from `low`
    up to `top` (the picture's px)."""
    timber = kit.hue("#c98d55", second=P.WOOD_DARK, wood=True, mottle=0.08, bump=0.15, worn=0, vary=0, glow=0.10)
    dark = kit.hue("#7c5130", second="#4e321c", wood=True, bump=0.1, worn=0, vary=0)
    for side in (-1, 1):
        s.use(dark).tube([spot(side * half * 0.8, back, 0), spot(side * half * 0.8, -6, -top - 9)], 0.022, 8)
        plate(s.use(timber), (side * half - 3, side * half + 3), (top, 0), 0, 0, 3, 0.8)
    for py in ((top, top + 6), (low - 1, low + 5)):
        plate(s.use(timber), (-half - 3, half + 3), py, 0, -0.5, 3.4, 0.8)
    plate(s.use(kit.hue("#2c3f38", second="#3a5048", mottle=0.22, grain=14, rough=0.9, worn=0, vary=0, glow=0.12)), (-half + 3, half - 3), (top + 5, low), 0, 0.3, 2, 0.3)
    plate(s.use(timber), (-half + 2, half - 2), (low - 2, low + 1), 0, -3, 4, 0.5)
    s.use(kit.hue("#fffbe6", worn=0, vary=0, glow=0.2)).tube([drawn(-half * 0.5, low - 3, 0, -1.6), drawn(-half * 0.2, low - 3, 0, -1.6)], 0.009, 6)


def truck(_key):
    s = kit.Shape("truck", 5)
    for build in (shell, window, awning, roof):
        build(s)
    for x in (-70, 60):
        wheel(s, x)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    menu = kit.Shape("menu", 6)
    a_frame(menu, 17, -58, -9, -12)
    return kit.stand(menu.mesh(), spot(-138, -4, 0), index=THING)


def chalkboard(_key):
    s = kit.Shape("chalkboard", 7)
    a_frame(s, 31, -98, -24, -20)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def parasol(_key):
    """A table and two stools under it, somebody's tea on the table."""
    s = kit.Shape("parasol", 4)
    iron = lambda: kit.hue(P.IRON, second=P.IRON_LIT, rough=0.45, mottle=0.06, worn=0, vary=0)
    for x in (-33, 33):
        s.use(iron())
        turned(s, [(7, 4.4, 0), (6.4, 4, 1.4), (1.7, 1.1, 2), (1.7, 1.1, 14)], (x, -3), 24)
        s.use(cloth("#ff9bd2", 0.14))
        turned(s, [(9.6, 6, 13), (10.4, 6.6, 14.6), (10, 6.3, 17), (8, 5, 18), (0.1, 0.1, 18.2)], (x, -3), 32)
    s.use(iron())
    turned(s, [(12, 7.6, 0), (11.4, 7.2, 1.6), (2.6, 1.7, 2.6), (2.2, 1.5, 28)], (0, -8), 32)
    s.use(kit.hue("#fbf6ec", second="#e6dccb", rough=0.4, worn=0, vary=0, glow=0.14))
    turned(s, [(21, 13.6, 26), (22, 14.3, 27), (22, 14.3, 28.8), (21.4, 13.9, 29.6), (0.1, 0.1, 29.6)], (0, -8), 64)
    turned(s, [(1.5, 1.0, 29), (1.3, 0.9, 92)], (0, -8), 16)
    s.use(cloth("#dcb8ff", 0.24))
    turned(s, [(2.9, 1.9, 29.6), (3.8, 2.5, 38)], (10, -2), 20)
    s.use(cloth("#ffffff", 0.24))
    turned(s, [(4.2, 2.8, 38), (4.0, 2.6, 39.4), (0.1, 0.1, 39.6)], (10, -2), 20)
    s.use(cloth("#ff6f9a", 0.2)).tube([spot(10.5, -2, 39), spot(12.5, -2, 46)], 0.011, 6)
    canopy(s, -8, (54, 27), 81, 100, (CREAM, "#ff6f9a"), 16, 6, 0.03)
    s.use(kit.hue(P.GILT, rough=0.35, worn=0, vary=0, glow=0.1)).ball(spot(0, -8, 101), 0.028, (1, 1, 1.2), 3)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
