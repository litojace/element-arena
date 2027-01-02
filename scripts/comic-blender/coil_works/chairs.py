"""The band's eight canteen chairs and what waits on them. Feet at the origin,
a unit wide from one chair to the next."""
import math

import trailkit  # noqa: F401
from coilworks import palette as P
from kit import TAU, Shape, hue

HELD = ("guitar", "horn", "keys", "drum", "tambourine", None, "triangle", "bass")
SEAT = 0.50                                                 # how high they sit


def brass():
    return P.plain("#f0b83e", second="#ffdc7c", rough=0.24, metal=0.45)


def ring(s, r, thick, at, start=0.0, end=TAU, n=30):
    x, y, z = at
    s.tube([(x + r * math.cos(a), y, z + r * math.sin(a)) for a in (start + (end - start) * i / n for i in range(n + 1))], thick, 9)


def chair(s, x, dusted):
    red = hue("#d9503f" if dusted else "#a83c3a", second="#f0806a" if dusted else "#c65648", rough=0.22 if dusted else 0.42, mottle=0.10, worn=0.25, vary=0)
    s.use(P.steel(1))
    for u in (-1, 1):
        s.tube([(x + u * 0.36, -0.26, 0), (x + u * 0.29, -0.20, SEAT - 0.03)], 0.022, 9)
        s.tube([(x + u * 0.34, 0.30, 0), (x + u * 0.28, 0.20, SEAT - 0.03), (x + u * 0.27, 0.23, SEAT + 0.24), (x + u * 0.25, 0.27, SEAT + 0.46)], 0.022, 9)
        s.tube([(x + u * 0.325, -0.23, 0.22), (x + u * 0.31, 0.24, 0.22)], 0.014, 7)
        s.use(P.iron()).ball((x + u * 0.36, -0.26, 0.012), 0.032, n=2).use(P.steel(1))
    s.use(red).box((x, 0, SEAT), (0.74, 0.56, 0.11), 0.050)
    s.box((x, 0.27, SEAT + 0.47), (0.64, 0.085, 0.42), 0.040, (-0.10, 0, 0))
    s.use(P.steel(2))
    for u in (-1, 1):
        s.ball((x + u * 0.25, 0.215, SEAT + 0.47), 0.020, (1, 0.5, 1), 2)
    if dusted:                                              # a cloth over its back: somebody keeps it clean
        s.use(hue("#f1e4c8", second="#fff6e2", rough=0.9, mottle=0.08, worn=0, vary=0)).box((x + 0.17, 0.215, SEAT + 0.55), (0.17, 0.022, 0.27), 0.010, (-0.10, 0, 0))
        s.box((x + 0.17, 0.262, SEAT + 0.690), (0.17, 0.12, 0.022), 0.010)
        s.use(P.plain("#5f9aff")).box((x + 0.17, 0.200, SEAT + 0.455), (0.172, 0.012, 0.022), 0.004)


def strings(s, x, body, paler, k, lean):
    """A guitar standing on the seat, its neck past the chair's back."""
    s.move((x + 0.05 * lean, -0.10, SEAT + 0.05), (-0.14, 0.20 * lean, 0), (k, k, k))
    wood = hue(body, second=paler, rough=0.22, mottle=0.08, worn=0.15, vary=0)
    deep = 0.055
    for z, r in ((0.17, 0.195), (0.40, 0.145)):
        s.use(wood).ball((0, 0, z), r, (1, deep / r, 1), 4)
    s.box((0, 0, 0.30), (0.215, deep * 1.7, 0.20), 0.03)
    s.use(P.plain("#fbeed2"))
    for z, r in ((0.17, 0.198), (0.40, 0.148)):
        ring(s, r, 0.008, (0, -0.004, z), *((2.5, 6.92) if z < 0.3 else (-0.42, 3.56)))
    s.use(P.plain("#33233a")).ball((0, -0.050, 0.315), 0.058, (1, 0.25, 1), 3)
    s.use(P.wood()).box((0, -0.058, 0.155), (0.15, 0.018, 0.030), 0.006)
    s.use(hue("#6b452f", second="#8f6246", rough=0.4, wood=True, worn=0.2, vary=0)).box((0, -0.045, 0.70), (0.050, 0.035, 0.54), 0.008)
    s.box((0, -0.035, 1.03), (0.088, 0.034, 0.145), 0.012)
    s.use(P.steel(1))
    for i in range(3):
        for u in (-1, 1):
            s.ball((u * 0.058, -0.035, 0.985 + i * 0.045), 0.013, n=2)
    s.use(P.plain("#fdf6e6"))
    for i in range(4):
        s.tube([(-0.018 + i * 0.012, -0.072, 0.155), (-0.015 + i * 0.010, -0.066, 1.0)], 0.0028, 4)
    s.move()


def horn(s, x):
    y, z = -0.10, SEAT + 0.22
    s.use(brass()).tube([(x - 0.40, y, z + 0.05), (x - 0.10, y, z + 0.03), (x + 0.15, y, z + 0.015), (x + 0.27, y, z), (x + 0.36, y, z - 0.01)], [0.018, 0.022, 0.034, 0.066, 0.135], 18)
    s.tube([(x - 0.16, y, z + 0.035), (x - 0.19, y, z - 0.05), (x - 0.13, y, z - 0.105), (x + 0.10, y, z - 0.115), (x + 0.16, y, z - 0.06), (x + 0.13, y, z + 0.012)], 0.019, 10)
    s.lathe([(0.030, 0), (0.022, 0.03), (0.012, 0.05)], 12, (x - 0.42, y, z + 0.03))
    for i in range(3):
        s.use(brass()).tube([(x - 0.08 + i * 0.075, y, z - 0.10), (x - 0.08 + i * 0.075, y, z + 0.085)], 0.024, 12)
        s.use(P.porcelain()).ball((x - 0.08 + i * 0.075, y, z + 0.115), 0.024, (1, 1, 0.6), 2)


def keys(s, x):
    y, z = -0.13, SEAT + 0.12
    s.move((x, y, z), (0.42, 0, 0))
    s.use(P.plain("#3b4472", second="#56629a", rough=0.35)).box((0, 0, 0), (0.86, 0.30, 0.09), 0.022)
    s.use(P.plain("#fbf4e4", rough=0.3))
    n = 13
    for i in range(n):
        s.box(((i + 0.5 - n / 2) * 0.060, -0.045, 0.050), (0.055, 0.185, 0.026), 0.006)
    s.use(P.plain("#2b2c46", rough=0.3))
    for i in range(n - 1):
        if i % 7 not in (2, 6):
            s.box(((i + 1 - n / 2) * 0.060, -0.005, 0.070), (0.032, 0.108, 0.026), 0.006)
    for i, col in enumerate((P.EAST, P.PINK, P.CYAN)):
        s.use(P.plain(col)).ball((-0.33 + i * 0.075, 0.105, 0.052), 0.022, (1, 1, 0.6), 2)
    s.move()


def drum(s, x):
    y, z, r = -0.06, SEAT + 0.055, 0.270
    s.use(P.plain("#d8493f", second="#ee7260", rough=0.3)).lathe([(r, 0.02), (r, 0.29)], 34, (x, y, z), close=False)
    for low, high in ((0.0, 0.045), (0.262, 0.312)):
        s.use(P.plain("#fbf0d8")).lathe([(r - 0.01, low), (r + 0.018, low + 0.006), (r + 0.018, high - 0.006), (r - 0.01, high)], 34, (x, y, z))
    s.use(P.plain("#fffaf0", rough=0.6)).lathe([(0.001, 0.302), (r - 0.008, 0.302)], 34, (x, y, z), close=False)
    s.use(P.plain("#fbf0d8"))
    n = 12
    at = lambda i, up: (x + (r + 0.010) * math.cos(TAU * i / n), y + (r + 0.010) * math.sin(TAU * i / n), z + up)
    for i in range(n):
        s.tube([at(i, 0.045), at(i + 0.5, 0.265), at(i + 1, 0.045)], 0.009, 6)
    s.use(P.wood())
    for u, turn in ((-1, 0.5), (1, -0.4)):                 # its sticks, crossed on the skin
        a = (x - u * 0.17, y - 0.16, z + 0.327)
        b = (x + u * 0.20, y + 0.10 + turn * 0.02, z + 0.332)
        s.tube([a, b], 0.013, 8).ball(b, 0.027, n=2)


def tambourine(s, x):
    at = (x, -0.13, SEAT + 0.055 + 0.235)
    s.use(P.wood())
    ring(s, 0.215, 0.034, at)
    for i in range(8):
        a = TAU * (i + 0.5) / 8
        s.use(brass()).ball((x + 0.215 * math.cos(a), at[1] - 0.030, at[2] + 0.215 * math.sin(a)), 0.034, (1, 0.35, 1), 3)


def triangle(s, x):
    y, z = -0.13, SEAT + 0.085
    corners = [(x - 0.20, y, z), (x + 0.21, y, z), (x, y + 0.02, z + 0.37), (x - 0.165, y, z + 0.075)]
    s.use(P.steel(1)).tube([p for a, b in zip(corners, corners[1:]) for p in (a, tuple(q + (w - q) * 0.9 for q, w in zip(a, b)))] + corners[-1:], 0.020, 10)


def hold(s, what, x):
    if what in ("guitar", "bass"):
        strings(s, x, *(("#3fa58c", "#63c4a8", 1.0, 1) if what == "guitar" else ("#7f58c4", "#a07ede", 1.10, -1)))
    elif what:
        {"horn": horn, "keys": keys, "drum": drum, "tambourine": tambourine, "triangle": triangle}[what](s, x)


def row(pitch):
    """All eight, `pitch` apart, the middle of the row over the origin."""
    s = Shape("band-chairs", 1)
    for i, what in enumerate(HELD):
        x = (i - 3.5) * pitch
        chair(s, x, what is None)
        hold(s, what, x)
    return s.mesh()
