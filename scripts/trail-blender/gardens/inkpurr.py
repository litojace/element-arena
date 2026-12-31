"""Inkpurr and its copies: an ink cat rising out of a porcelain pot, the
pot's lid between its ears and a crescent moon at the tip of its tail."""
import math

from kit import TAU, hue

from . import palette as P


def ink():
    return hue(P.INK, second="#2a2160", rough=0.14, mottle=0.06, worn=0, vary=0)


def porcelain():
    return hue(P.PORCELAIN, second="#c6cdfb", rough=0.18, mottle=0.05, worn=0.1, vary=0)


def gold():
    return hue(P.GOLD, second="#f6d083", rough=0.3, metal=0.55, worn=0.4, vary=0)


def crescent(s, at, r, thick, turn=0.0, open_=0.62):
    """A crescent moon standing in the picture's plane."""
    x, y, z = at
    outer = [(r * math.cos(a), r * math.sin(a)) for a in [math.radians(60 + 240 * i / 24) for i in range(25)]]
    inner = [(r * 0.46 + r * open_ * 1.12 * math.cos(a), r * 0.98 * open_ * 1.26 * math.sin(a)) for a in [math.radians(248 - 136 * i / 20) for i in range(21)]]
    c, k = math.cos(turn), math.sin(turn)
    s.slab([(x + c * u - k * v, z + k * u + c * v) for u, v in outer + inner], y - thick / 2, y + thick / 2)


def inkpurr(s, at, size, flip=1, paw_up=True):
    """Builds it into the shape `s`, its pot standing at `at`, about 1.2 tall
    at size 1. `flip` -1 mirrors it."""
    X, Y, Z = at
    p = lambda x, y, z: (X + flip * x * size, Y + y * size, Z + z * size)
    ball = lambda x, y, z, r, squash=(1, 1, 1), n=3: s.ball(p(x, y, z), r * size, squash, n)
    tube = lambda pts, r, n=12: s.tube([p(*q) for q in pts], [k * size for k in r], n)
    lathe = lambda prof, x=0.0, y=0.0, n=40: s.lathe([(r * size, z * size) for r, z in prof], n, p(x, y, 0), close=False)
    # the pot
    s.use(porcelain())
    lathe([(0.20, 0.03), (0.30, 0.05), (0.45, 0.15), (0.50, 0.26), (0.45, 0.37), (0.36, 0.43), (0.35, 0.45)])
    s.use(gold())
    lathe([(0.19, 0.0), (0.26, 0.0), (0.27, 0.03), (0.24, 0.055), (0.19, 0.05)])
    lathe([(0.35, 0.425), (0.395, 0.435), (0.40, 0.465), (0.36, 0.48), (0.33, 0.46)])
    s.use(hue("#3f49b4", worn=0, vary=0))
    crescent(s, p(0.0, -0.475, 0.245), 0.085 * size, 0.05 * size, 0.35 * flip)
    for x in (-0.24, 0.25):
        ball(x, -0.425, 0.25, 0.024)
    # its body and head are one drop of ink
    s.use(ink())
    ball(0, 0, 0.50, 0.33, (1, 0.92, 0.7), 4)
    ball(0, -0.02, 0.76, 0.40, (1.10, 0.86, 0.84), 5)
    for sx in (-1, 1):
        tube([(sx * 0.27, 0.0, 0.93), (sx * 0.335, 0.0, 1.07), (sx * 0.37, 0.0, 1.21)], [0.135, 0.082, 0.010])
    # paws: one over the rim, one up, or both resting
    for sx in (-1, 1):
        if sx > 0 and paw_up:
            tube([(0.30, -0.04, 0.62), (0.47, -0.10, 0.66), (0.57, -0.12, 0.80)], [0.115, 0.105, 0.10])
            ball(0.585, -0.13, 0.87, 0.115)
        else:
            tube([(sx * 0.24, -0.14, 0.62), (sx * 0.29, -0.31, 0.52), (sx * 0.28, -0.40, 0.43)], [0.10, 0.095, 0.075])
            ball(sx * 0.28, -0.40, 0.42, 0.085, (1, 0.9, 0.85))
    for x, z in ((-0.06, 0.40), (0.05, 0.34), (0.13, 0.42)):  # ink that runs over the rim
        tube([(x, -0.33, 0.50), (x, -0.405, 0.46), (x, -0.435, z)], [0.045, 0.040, 0.030], 9)
        ball(x, -0.437, z, 0.034, (1, 0.8, 1.2), 2)
    # the tail and its moon
    tube([(-0.24, 0.10, 0.55), (-0.50, 0.10, 0.52), (-0.66, 0.08, 0.64), (-0.64, 0.06, 0.82), (-0.53, 0.05, 0.95), (-0.55, 0.04, 1.09), (-0.63, 0.04, 1.14)], [0.10, 0.095, 0.085, 0.075, 0.062, 0.048, 0.038])
    ball(-0.60, 0.04, 0.42, 0.028, (1, 1, 1.35), 2)
    s.use(gold())
    crescent(s, p(-0.70, 0.03, 1.22), 0.125 * size, 0.055 * size, -0.55 * flip)
    face(s, p, ball, tube, size, flip)
    # the pot's lid for a hat
    s.use(porcelain())
    s.lathe([(r * size, z * size) for r, z in ((0.185, 0.0), (0.175, 0.045), (0.12, 0.095), (0.03, 0.115))], 32, p(0.03, -0.03, 1.045), close=False)
    s.use(gold())
    s.lathe([(r * size, z * size) for r, z in ((0.15, -0.012), (0.20, -0.008), (0.205, 0.012), (0.18, 0.022))], 32, p(0.03, -0.03, 1.045), close=False)
    ball(0.03, -0.03, 1.18, 0.036)


def face(s, p, ball, tube, size, flip):
    for sx in (-1, 1):
        s.use(hue("#6d56b8", worn=0, vary=0))  # inside its ears
        tube([(sx * 0.285, -0.085, 0.99), (sx * 0.335, -0.050, 1.07), (sx * 0.362, -0.012, 1.165)], [0.062, 0.044, 0.006], 10)
        s.use(hue("#ffc93c", second="#ffe48a", rough=0.2, glow=0.65, mottle=0.04, worn=0, vary=0))
        ball(sx * 0.165, -0.325, 0.795, 0.092, (1.0, 0.42, 0.90))
        s.use(hue("#140e2c", rough=0.1, worn=0, vary=0))
        ball(sx * 0.155, -0.358, 0.795, 0.045, (0.72, 0.30, 1.35))
        s.use(hue("#ffffff", worn=0, vary=0, glow=0.3))
        ball(sx * 0.155 - 0.022, -0.375, 0.828, 0.016, n=2)
        s.use(hue("#e0719c", worn=0, vary=0))
        ball(sx * 0.285, -0.262, 0.700, 0.052, (1.15, 0.4, 0.62))
    s.use(hue("#f3a0b4", worn=0, vary=0))
    ball(0, -0.368, 0.725, 0.022, (1.2, 0.8, 0.8), 2)
    # a small open smile, two short round fangs and a tongue
    s.use(hue("#7a1f3c", worn=0, vary=0))
    ball(0, -0.330, 0.645, 0.068, (1.05, 0.50, 0.72))
    s.use(hue("#f2849c", worn=0, vary=0))
    ball(0, -0.350, 0.622, 0.042, (1.1, 0.5, 0.6))
    s.use(hue("#fffaf0", worn=0, vary=0))
    for sx in (-1, 1):
        ball(sx * 0.036, -0.358, 0.679, 0.0145, (0.9, 0.7, 1.2), 2)
