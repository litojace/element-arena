"""Plush animals, sitting: a round body on its bottom, legs out toward us from
the bottom's two corners, arms from the shoulders, the head on top."""
from . import palette as P

BEAR, CAT, RABBIT = "bear", "cat", "rabbit"


def plush(t, x, y, up, r, tone, belly, kind=BEAR):
    """`r`: half the body's width in px. It sits on `up`, its back to y."""
    fur, soft = P.felt(tone, bump=0.6), P.felt(belly, bump=0.5)
    dark = P.coat("#3b2a26", worn=0)
    near = lambda d: y + d * r * 0.65          # toward us, in radii
    high = lambda h: up + h * r * 0.76         # up from where it sits
    t.use(fur).ball(x, near(0), high(0.95), r, (1, 0.9, 0.98))
    t.use(soft).ball(x, near(0.42), high(0.9), r * 0.66, (1, 0.8, 1.05))
    t.use(fur).ball(x, near(0.12), high(2.35), r * 0.86, (1.04, 0.92, 0.94))
    for s in (-1, 1):
        # A leg lies along the floor from the hip; its sole faces us.
        t.use(fur).rod([(x + s * r * 0.5, near(0.3), high(0.42)), (x + s * r * 0.74, near(1.15), high(0.42))], [r * 0.42, r * 0.44], 16)
        t.ball(x + s * r * 0.74, near(1.15), high(0.44), r * 0.45)
        t.use(soft).ball(x + s * r * 0.75, near(1.42), high(0.46), r * 0.28, (1, 0.7, 1))
        # An arm hangs from the shoulder, its paw on the thigh.
        t.use(fur).rod([(x + s * r * 0.68, near(0.2), high(1.55)), (x + s * r * 1.0, near(0.5), high(1.15)), (x + s * r * 0.86, near(0.85), high(0.85))], [r * 0.27, r * 0.28, r * 0.29], 14)
        t.ball(x + s * r * 0.86, near(0.85), high(0.85), r * 0.3)
        _ear(t, x, s, r, near, high, kind, fur, soft)
        t.use(dark).ball(x + s * r * 0.34, near(0.86), high(2.42), r * 0.1)
    t.use(soft).ball(x, near(0.82), high(2.12), r * 0.32, (1.15, 0.8, 0.85))
    t.use(dark).ball(x, near(1.1), high(2.24), r * 0.1, (1.3, 0.8, 0.9))


def _ear(t, x, s, r, near, high, kind, fur, soft):
    if kind == BEAR:
        t.use(fur).ball(x + s * r * 0.64, near(0.1), high(3.05), r * 0.3, (1, 0.6, 1))
        t.use(soft).ball(x + s * r * 0.64, near(0.26), high(3.04), r * 0.19, (1, 0.6, 1))
    elif kind == CAT:
        t.use(fur).rod([(x + s * r * 0.52, near(0.1), high(2.9)), (x + s * r * 0.68, near(0.1), high(3.5))], [r * 0.34, r * 0.07], 12)
        t.use(soft).rod([(x + s * r * 0.54, near(0.36), high(2.95)), (x + s * r * 0.66, near(0.22), high(3.32))], [r * 0.16, r * 0.04], 10)
    else:
        t.use(fur).rod([(x + s * r * 0.34, near(0.1), high(3.0)), (x + s * r * 0.42, near(0.05), high(3.7)), (x + s * r * 0.5, near(0), high(4.3))], [r * 0.2, r * 0.25, r * 0.12], 12)
        t.use(soft).rod([(x + s * r * 0.36, near(0.3), high(3.2)), (x + s * r * 0.42, near(0.26), high(3.7)), (x + s * r * 0.48, near(0.14), high(4.1))], [r * 0.09, r * 0.13, r * 0.06], 10)
