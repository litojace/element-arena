"""The Lantern Yard's great lantern, as the fight draws it: its measures and
colors are drawPost's (apps/client/src/raid-yard-pieces.ts), in the fight's
pixels from the floor up, so the map and the comic show the same one."""
import math

from kit import TAU, hue

PX = 1.14 / 101  # 1.14 tall at k 1


def bronze():
    return hue("#b98d4a", second="#e6c47e", rough=0.4, metal=0.35, worn=0.4, vary=0)


def iron():
    return hue("#1f1b2e", second="#2e2a45", rough=0.5, mottle=0.08, worn=0.25, vary=0)


def frame():
    """Blacker than the post: the flame is right behind it."""
    return hue("#07060c", rough=1.0, mottle=0, worn=0, vary=0)


def roof():
    return hue("#2b2741", second="#4a4470", rough=0.5, mottle=0.10, worn=0.30, vary=0)


def foot():
    return hue("#aeabbd", second="#8a87a0", mottle=0.18, grain=30, worn=0.35, vary=0.02)


def glass(lit):
    if lit:
        return hue("#ff9f30", second="#ffbb58", rough=0.9, glow=0.70, mottle=0.06, worn=0, vary=0)
    return hue("#5c629a", second="#454a7c", rough=0.35, mottle=0.10, worn=0, vary=0)


def _tear(size, low):
    """A flame's outline, drawFlame's: (x, z) from its foot at `low`."""
    half = [(0, 0), (2.6, 0.7), (4.2, 2.4), (4.3, 5.0), (3.3, 8.2), (1.6, 11.8), (0, 15)]
    return [(x * size, low + z * size) for x, z in half] + [(-x * size, low + z * size) for x, z in half[-2:0:-1]]


def _flame(s, at, px, front):
    """Behind the glass, so drawn on it: the front pane leans out upward."""
    for size, low, near, tone, glow in ((1.15, 54, 0.3, "#ff3206", 0.8), (0.62, 55, 0.6, "#fff3c4", 2.2)):
        s.use(hue(tone, glow=glow, worn=0, vary=0))
        y = at(0, front - near, 0)[1]
        s.slab([at(x, 0, z)[::2] for x, z in _tear(size, low)], y, y + 3 * px)


def yard_lantern(s, at, k, lit):
    """It stands at `at`; the two stone steps' front is toward us."""
    px = PX * k
    to = lambda x, y, z: (at[0] + x * px, at[1] + y * px, at[2] + z * px)
    turned = lambda profile, n=16: s.lathe([(r * px, z * px) for r, z in profile], n, at, n > 6)
    band = lambda half, low, high, n=6: turned([(half - 0.8, low), (half, low + 0.8), (half, high - 0.8), (half - 0.8, high)], n)
    s.use(foot()).box(to(0, 0, 4.5), (42 * px, 34 * px, 13 * px), 1.2 * px)
    s.use(foot()).box(to(0, 0, 14), (27 * px, 22 * px, 6.4 * px), 1.0 * px)
    s.use(iron())
    turned([(3.6, 15), (3.6, 50)])
    turned([(1, 45.5), (4, 48), (4, 50)])
    for side in (-1, 1):  # the scrolls under the lamp
        s.tube([to(side * x, 0, z) for x, z in ((3, 39), (7.5, 40.5), (11, 44), (11.5, 47.5), (11, 50.5))], 1.0 * px, 6)
        s.tube([to(side * 9.6 + 1.9 * math.cos(i * TAU / 10), 0, 41.6 + 1.9 * math.sin(i * TAU / 10)) for i in range(11)], 0.8 * px, 6)
    s.use(bronze())
    band(6.2, 17, 21, 16)
    band(5.0, 33, 35.6, 16)
    band(16.4, 48, 52)
    band(18.6, 77, 81.5)
    s.use(glass(lit))
    turned([(13, 51.5), (16, 77.5)], 6)
    if lit:
        _flame(s, to, px, -15 * math.cos(math.pi / 6))
    s.use(frame())
    for i in range(6):
        c, q = math.cos(i * TAU / 6), math.sin(i * TAU / 6)
        s.tube([to(13.4 * c, 13.4 * q, 51.5), to(16.4 * c, 16.4 * q, 77.5)], 1.2 * px, 6)
    s.use(roof())
    turned([(21.5, 81), (20.5, 82.2), (12.5, 84.6), (8.6, 89), (3, 95), (0.5, 95.4)], 6)
    s.use(bronze()).ball(to(0, 0, 95.8), 1.6 * px, n=2)
    s.tube([to(2.7 * math.cos(i * TAU / 16), 0, 98.9 + 2.7 * math.sin(i * TAU / 16)) for i in range(17)], 0.8 * px, 6)
