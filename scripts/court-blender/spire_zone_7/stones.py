"""The seventh zone's cover: a generator house with a copper coil on its steel
doors, a low wall with three copper rails along its top, slate with yellow crystal
in it, a small coil under a copper ring. Each fills its solid footprint and is
nowhere drawn outside it."""
import math

import courtkit  # noqa: F401
from built import Built, at

from spire import stones
from spire.stones import TIP, cap, courses, lit_wall, open_wall, outcrop, wall

from .looks import ceramic, copper, steel


def insulator(s, x, y, foot, tall, r):
    """A white ceramic post of three skirts, on a steel foot."""
    line = [(r * 0.55, foot)]
    for k in range(3):
        low = foot + tall * k / 3
        line += [(r * (1 - 0.14 * k), low + tall * 0.07), (r * (0.92 - 0.14 * k), low + tall * 0.17), (r * (0.50 - 0.05 * k), low + tall * 0.25), (r * (0.48 - 0.05 * k), low + tall * 0.33)]
    s.use(ceramic()).round(x, y, [*line, (0, foot + tall)], n=20, close=False)


def gate(p, name, x, y, w, h, seed):
    """Two steel leaves, shut, a flat copper coil across them; on the flat roof
    two ceramic posts carry a copper bar."""
    s, front, deep = Built(name), y + h - 1, 20
    back, middle = front - deep, x + w / 2
    high = h + TIP - deep - 1 - 22                # the roof; the posts stand on it
    door, inner = high - 10, w * 0.30
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 9, 1, w / 3, seed)
    for side in (-1, 1):
        a, b = sorted((middle + side * 0.6, middle + side * inner))
        s.use(steel()).block(a, b, front - 9, back + 4, 9, door, 0.006)
        for k in range(4):
            # Slats to let the heat out, above and below the coil.
            up = 9 + (door - 9) * (0.07, 0.15, 0.85, 0.93)[k]
            s.block(a + 2.5, b - 2.5, front - 9, front - 7.4, up - 1.1, up + 1.1, 0.002)
        a, b = (x + 2, middle - inner) if side < 0 else (middle + inner, x + w - 2)
        for k in range(2):
            s.use((lit_wall(p), wall(p))[k]).block(a, b, back + 1, front - 3, 9 + (door - 9) * k / 2, 9 + (door - 9) * (k + 1) / 2, 0.014)
        s.use(copper()).block(a + 0.4, b - 0.4, front - 4, front - 2, door - 7, door - 4, 0.002)
    heart = 9 + (door - 9) * 0.5
    wide = min(inner - 4, (door - 9) * 0.29)
    turns = [(middle + wide * u * math.cos(3.2 * math.tau * u), front - 7.2, heart + wide * u * math.sin(3.2 * math.tau * u)) for u in (0.16 + 0.84 * n / 72 for n in range(73))]
    s.use(copper()).rod(turns, 1.25, 7)
    s.ball(at(middle, front - 7.6, heart), 0.030, n=2)
    s.use(cap(p)).block(x + 1, x + w - 1, back + 1, front - 1.2, door, high, 0.02)
    s.use(copper()).block(x + 3, x + w - 3, front - 3, front - 0.6, door + 3, door + 5.6, 0.002)
    for side in (-1, 1):
        insulator(s, middle + side * w * 0.27, front - deep / 2, high - 0.5, 14, 5.0)
    s.use(copper()).rod([(middle - w * 0.35, front - deep / 2, high + 15), (middle + w * 0.35, front - deep / 2, high + 15)], 2.0, 10)
    for side in (-1, 1):
        s.ball(at(middle + side * w * 0.35, front - deep / 2, high + 15), 0.034, n=2)
    return s.done()


def rail_wall(p, name, x, y, w, h, seed):
    """A low wall that runs away from us; three copper rails lie along its top in
    a steel channel, on white ceramic feet."""
    s = Built(name)
    a, b, c, d, high = open_wall(s, p, x, y, w, h, seed, steel())
    s.use(steel()).block(a, b, c, d, high - 9, high - 6, 0)
    many = round((d - c) / 34)
    for k in range(many):
        across = c + (d - c) * (k + 0.5) / many
        s.use(ceramic()).block(a + 2.5, b - 2.5, across - 2.6, across + 2.6, high - 6.5, high - 3.0, 0.006)
    for k in range(3):
        along = a + (b - a) * (k + 0.5) / 3
        s.use(copper()).block(along - 2.5, along + 2.5, c + 3, d - 3, high - 3.2, high - 0.2, 0.006)
    return s.done()


def coil(p, name, x, y, w, h, seed):
    """A column wound in copper wire, a smooth copper ring round its head."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    axis = front - 16
    courses(s, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 10, 1, w / 3, seed)
    s.use(cap(p)).block(x + 9, x + w - 9, front - 28.5, front - 3.5, 10, 15, 0.02)
    turn = lambda look, line, n=32, close=False: s.use(look).round(middle, axis, line, n=n, close=close)
    turn(steel(), [(0, 15), (20, 15), (20, 18), (14, 20), (0, 20)])
    turn(ceramic(), [(0, 19), (13, 19), (13.5, 21), (11, 23.5), (0, 23.5)])
    turn(steel(), [(8.5, 23), (8.5, 66), (0, 66)])
    for k in range(12):
        up = 26 + 3.3 * k
        turn(copper(), [(8.3, up - 1.5), (9.9, up - 0.9), (10.3, up), (9.9, up + 0.9), (8.3, up + 1.5)])
    turn(ceramic(), [(0, 65), (11, 65), (11.5, 67), (9, 69), (0, 69)])
    ring = [(17.5 + 7.2 * math.cos(t), 76 + 6.4 * math.sin(t)) for t in (math.tau * n / 16 for n in range(16))]
    turn(copper(), ring, 40, True)
    turn(copper(), [(0, 70), (13, 74), (13, 78), (5, 81), (4.5, 86), (0, 86)])
    s.use(ceramic()).ball(at(middle, axis, 89.5), 0.056, n=3)
    return s.done()


def points(*those):
    return outcrop(*those, tip=TIP, wide=0.60)


def cover(p, layout):
    return stones.cover(p, layout, dict(gates=gate, walls=rail_wall, crystals=points, captain=points, pylons=coil))
