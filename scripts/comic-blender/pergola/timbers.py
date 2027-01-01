"""What holds the vines up: old posts, beams along and across, the lattice at
the back; and the bench."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue, timber
from promenade.props import gilt  # noqa: F401

from .views import LATTICE_AT, POSTS_AT, PANEL, on

WOOD = (("#a07a5e", "#5f4536"), ("#93705a", "#584033"), ("#ab8468", "#664b3a"))
BEAM = (1.815, 1.955)                 # its foot and its top
LATH, LEAN = 62, 460


def tones():
    return [timber(c, d) for c, d in WOOD]


def frame(posts):
    wood, s = tones(), Shape("pergola", 7)
    deep = (BEAM[0] + BEAM[1]) / 2
    for i, u in enumerate(posts):
        x, y, _ = on(u, 0)
        s.use(wood[i % 3]).box((x, y, BEAM[0] / 2), (0.145, 0.145, BEAM[0]), 0.016)
        s.use(wood[(i + 1) % 3]).box((x, y, 0.05), (0.19, 0.19, 0.10), 0.014)
        for way in (-1, 1):  # a brace to the beam
            s.tube([(x + way * 0.05, y, BEAM[0] - 0.30), (x + way * 0.27, y, BEAM[0] + 0.02)], 0.030, 4, False)
    s.use(wood[0]).box((0, POSTS_AT, deep), (16, 0.15, BEAM[1] - BEAM[0]), 0.012)
    s.use(wood[1]).box((0, LATTICE_AT, deep), (16, 0.12, BEAM[1] - BEAM[0]), 0.012)
    for i in range(-9, 10):
        s.use(wood[i % 3]).box((i * 0.78 + 0.2, (POSTS_AT + LATTICE_AT) / 2 - 0.35, BEAM[1] + 0.05), (0.085, LATTICE_AT - POSTS_AT + 1.7, 0.11), 0.010)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lattice(spans):
    """Crossed laths in a frame, from row 210 down to the stones."""
    wood = tones()
    x = lambda u: on(u, 0, LATTICE_AT)[0]
    top, foot = on(0, 212, LATTICE_AT)[2], 0.03
    for u0, u1 in spans:
        s = Shape("lattice", round(u0) + 2000)
        a, b, lean = x(u0), x(u1), LEAN * LATTICE_AT / PANEL.focal
        step = LATH * LATTICE_AT / PANEL.focal
        for way in (-1, 1):
            s.use(wood[0 if way > 0 else 1])
            for i in range(-12, int((b - a) / step) + 12):
                line = clipped(a + i * step, foot, a + i * step + way * lean, top, a, b)
                if line:
                    (p, z0), (q, z1) = line
                    y = LATTICE_AT + 0.016 * way
                    s.tube([(p, y, z0), (q, y, z1)], 0.017, 4, False)
        s.use(wood[2])
        for z in (top, foot):
            s.box(((a + b) / 2, LATTICE_AT - 0.01, z), (b - a + 0.06, 0.07, 0.055), 0.008)
        for u in (a, b):
            s.box((u, LATTICE_AT - 0.01, BEAM[0] / 2), (0.075, 0.08, BEAM[0]), 0.008)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def clipped(x0, z0, x1, z1, a, b):
    """The part of a line between two uprights."""
    t0, t1 = 0.0, 1.0
    ta, tb = sorted(((a - x0) / (x1 - x0), (b - x0) / (x1 - x0)))
    t0, t1 = max(t0, ta), min(t1, tb)
    if t1 - t0 < 0.01:
        return None
    return tuple((x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) for t in (t0, t1))


def bench(unit):
    """Slats on curled iron legs, the dark under it."""
    wood, s = [timber(c, d) for c, d in (("#c29a74", "#7d5c44"), ("#b58c68", "#745540"), ("#cda67e", "#86644a"))], Shape("bench", 4)
    front = PANEL.away_at(768)
    k = front / PANEL.focal
    x0, half, seat, deep = (unit - 1800) * k, 272 * k, PANEL.eye - (680 - PANEL.horizon) * k, 0.46
    for i in range(4):
        s.use(wood[i % 3]).box((x0, front + 0.02 + (i + 0.5) * deep / 4, seat), (2 * half + 0.05, deep / 4 - 0.016, 0.034), 0.010)
    lean = 0.16
    for i in range(2):
        z = seat + 0.13 + i * 0.135
        s.use(wood[(i + 1) % 3]).box((x0, front + deep + 0.05 + lean * (z - seat), z), (2 * half - 0.02, 0.032, 0.098), 0.010, (-lean, 0, 0))
    s.use(hue("#75604f", second="#a98460", rough=0.5, mottle=0.18, worn=0.6, vary=0))
    for side in (-1, 0, 1):
        x, y0, y1 = x0 + side * (half - 0.10), front + 0.03, front + deep
        s.tube([(x, y0 + 0.02, seat - 0.02), (x, y0 - 0.035, seat * 0.62), (x, y0 + 0.045, seat * 0.28), (x, y0 + 0.01, 0.025), (x, y0 - 0.055, 0.03)], 0.021, 10)
        s.tube([(x, y1, 0.02), (x, y1 - 0.03, seat * 0.5), (x, y1 + 0.02, seat), (x, y1 + 0.075, seat + 0.33)], 0.021, 10)
        s.tube([(x, y0, seat - 0.03), (x, y1, seat - 0.03)], 0.015, 8)
        if side:  # an arm rest that curls at its end
            s.tube([(x, y1 + 0.05, seat + 0.20), (x, y0 + 0.10, seat + 0.21), (x, y0 + 0.02, seat + 0.19), (x, y0 + 0.01, seat + 0.14), (x, y0 + 0.05, seat + 0.12)], 0.017, 8)
            s.tube([(x, y0 + 0.06, seat), (x, y0 + 0.09, seat + 0.20)], 0.015, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
