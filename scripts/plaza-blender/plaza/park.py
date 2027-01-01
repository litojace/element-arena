"""The park south of the fence: the bandstand, picnics on checked blankets and
the balloon that floats over them."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import DOWN, UNIT
from kinds import THING

from . import palette as P
from .boxes import box, spot
from .canopy import canopy, cloth
from .turned import turned

AWAY = -46                 # the bandstand's middle, px behind its anchor
FLOOR, EAVES, TIP = 13, 98, 160
CHECKS = ("#ee5c68", "#57a6ee", "#f2c33f", "#6cc45c")
GORES = ("#ef4f61", "#ffd65b", "#4fb3ff", "#ffffff", "#8fe36a")


def white(**how):
    return kit.hue("#fbf4e6", **{"second": "#e6d9c2", "mottle": 0.05, "bump": 0.04, "worn": 0, "vary": 0, "glow": 0.14, **how})


def bandstand(s):
    at = (0, AWAY)
    s.use(kit.hue(P.MARBLE[1], second=P.MARBLE[0], mottle=0.1, bump=0.2, worn=0.2, vary=0, glow=0.10))
    turned(s, [(106, 57, 0), (106, 57, 5.4), (105, 56.4, 6), (98, 52, 6.1), (98, 52, 12.2), (97, 51.4, FLOOR), (0.1, 0.1, FLOOR)], at)
    posts = [(90 * math.cos(a), AWAY + 46 * math.sin(a)) for a in (np.arange(8) + 0.5) / 8 * math.tau]
    for x, y in posts:
        s.use(white())
        turned(s, [(4.6, 3, FLOOR), (4.6, 3, 20), (3.2, 2.1, 21.5), (2.8, 1.9, 90), (4.4, 2.9, 92), (4.4, 2.9, EAVES + 2)], (x, y), 20)
    for i, ((ax, ay), (bx, by)) in enumerate(zip(posts, posts[1:] + posts[:1])):
        if i == 1:             # the side one walks in by, toward us
            continue
        for up in (20, 36):
            s.use(white()).tube([spot(ax, ay, up), spot(bx, by, up)], 0.011, 6)
        for k in range(1, 8):
            x, y = ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8
            s.tube([spot(x, y, 20), spot(x, y, 36)], 0.007, 5)
    canopy(s, AWAY, (110, 60), EAVES, TIP, ("#2f9488", "#fbf1dd"), 16, 9)
    s.use(kit.hue(P.GILT, second=P.GILT_LIT, rough=0.35, worn=0, vary=0, glow=0.1)).ball(spot(0, AWAY, TIP + 2), 0.040, (1, 1, 1.2), 3)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def checked(s, color, corners, n=(10, 6)):
    """A checked cloth between four corners on the ground."""
    tones = [cloth(c, 0.12) for c in ("#fff8ef", P.between("#fff8ef", color, 0.55), color)]
    (a, b, c, d) = (np.array(v, float) for v in corners)
    at = lambda u, v: a + (b - a) * u + (d - a) * v + (a - b + c - d) * u * v
    for i in range(n[0]):
        for j in range(n[1]):
            square = [at(u / n[0], v / n[1]) for u, v in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            s.use(tones[i % 2 + j % 2]).add([spot(x, y, 1.4) for x, y in square], [(3, 2, 1, 0)])
    rim = [a, b, c, d, a]
    s.use(tones[2]).tube([spot(x, y, 0.9) for x, y in rim], 0.010, 6)


def picnic(s, color, lean):
    checked(s, color, [(-46 + lean, -27), (46 + lean, -27), (50 - lean, 13), (-50 - lean, 13)])
    wicker = kit.hue("#c88f52", second="#99662f", grain=70, mottle=0.14, bump=0.5, worn=0, vary=0)
    box(s.use(wicker), (-38, -13), (-20, -8), (1.4, 15), 1.6)
    box(s.use(kit.hue("#a8743c", second="#7c5130", grain=70, bump=0.4, worn=0, vary=0)), (-39, -12), (-21, -7), (13.6, 17), 1.0)
    s.tube([spot(-34, -13, 16), spot(-33, -13, 20), spot(-25.5, -13, 23), spot(-18, -13, 20), spot(-17, -13, 16)], 0.016, 8)
    s.use(white())
    turned(s, [(5, 3.3, 1.5), (11, 7.2, 3.0), (10.4, 6.8, 3.2), (0.1, 0.1, 2.4)], (14, -5), 30)
    s.use(cloth("#ff9dbd", 0.2)).slab([(0.05, 0.04), (0.21, 0.04), (0.21, 0.10), (0.05, 0.10)], 0.04, 0.11)
    s.use(cloth("#fff1e0", 0.2)).slab([(0.05, 0.10), (0.21, 0.10), (0.21, 0.125), (0.05, 0.125)], 0.035, 0.115)
    s.use(cloth("#ef3f5b", 0.15)).ball((0.16, 0.07, 0.145), 0.022, (1, 1, 1), 3)
    s.use(cloth("#9ad4ff", 0.2))
    turned(s, [(2.8, 1.8, 1.4), (3.6, 2.4, 10)], (35, -11), 18)
    s.use(cloth("#7a4a2a", 0.1))
    turned(s, [(3.3, 2.1, 8.6), (0.1, 0.1, 8.7)], (35, -11), 18)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def balloon(s):
    """Fourteen gores swelling between their seams, a skirt, ropes that hold a
    wicker basket."""
    up = np.array([54, 58, 66, 78, 92, 106, 118, 127, 133, 136.5])
    wide = np.array([13, 15, 24, 36, 45, 48, 45, 35, 20, 0.5])
    n = 14
    for g in range(n):
        t = np.linspace(0, 1, 7)
        turn, swell = (g + t) / n * math.tau, 1 + 0.035 * np.sin(t * math.pi)
        s.use(cloth(GORES[g % 5], 0.16))
        s.sheet([[spot(w * k * math.cos(a), w * k * DOWN / UNIT * math.sin(a), float(u)) for a, k in zip(turn, swell)] for u, w in zip(up, wide)])
    s.use(cloth("#8a5a34", 0.05))
    turned(s, [(12, 7.8, 51), (13.4, 8.7, 55)], (0, 0), 40)
    s.use(kit.hue("#7a5636", grain=90, worn=0, vary=0))
    for x in (-1, 1):
        for y in (-1, 1):
            s.tube([spot(x * 10, y * 5.5, 52), spot(x * 12, y * 6, 17)], 0.008, 5)
    wicker = kit.hue("#cf985a", second="#99662f", grain=70, mottle=0.14, bump=0.5, worn=0, vary=0)
    box(s.use(wicker), (-13, 13), (-8, 6), (0, 15), 2.0)
    box(s.use(kit.hue("#8a5a34", worn=0, vary=0)), (-14.4, 14.4), (-9.4, 7.4), (14, 18), 1.4)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def park(key):
    """`park:gazebo`, `park:picnic:<which>`, `park:balloon`."""
    what, *which = key.split(":")[1:]
    if what == "picnic":
        i = int(which[0])
        return picnic(kit.Shape("picnic", i), CHECKS[i % 4], (2, 0, -2, 3)[i % 4])
    return {"gazebo": bandstand, "balloon": balloon}[what](kit.Shape(what, 3))
