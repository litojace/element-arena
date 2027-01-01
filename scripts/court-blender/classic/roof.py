"""The hall's roof: blue-gray tiles in straight rows from the ridge down to the
eave, a hip at each end, and a curved gable over the alcove."""
import math

import courtkit  # noqa: F401
import numpy as np
from kinds import PAVING, THING

from . import palette as P
from .build import Built, at
from .hall import ENDS, HEAD, MIDDLE, WALL

LEFT, RIGHT = ENDS[0] - 26, ENDS[1] + 26
EAVE, RIDGE = WALL + 18, WALL - 150    # where its edges lie on the ground (px)
LOW, HIGH = HEAD + 3, HEAD + 76        # and how high (drawn px)
DEEP = EAVE - RIDGE
HIP = DEEP * 1.15                      # how far in from each end the ridge starts
ROWS = 13                              # tiles from eave to ridge
ROLL, PITCH = 3.1, 14.0                # a round tile's half width, and from one to the next

GABLE = 150, 52, 7                    # the curved gable: half its width, its height, how far out


def slope(t):
    """Height at t of the way up: the slope sags a little, as old roofs are built."""
    return LOW + (HIGH - LOW) * (t - 0.07 * math.sin(math.pi * t))


def tiles_down(s, across, top_t, n):
    """One row of round tiles up the slope to `top_t`, each lapping the next."""
    steps = max(1, round(ROWS * top_t))
    points, radii = [], []
    for k in range(steps):
        for t, r in ((k / ROWS + 0.002, ROLL), (min((k + 0.96) / ROWS, top_t), ROLL * 0.80)):
            if points and t <= points[-1]:
                continue
            points.append(t)
            radii.append(r / 100)
    s.use(P.tile(n % 3))
    s.tube([across(t) for t in points], radii, 7)


def main_slope():
    s = Built("roof-pans", 1).use(P.tile(2))
    for k in range(ROWS):
        a, b = k / ROWS, (k + 1) / ROWS
        inset = lambda t: HIP * t
        rows = [[at(LEFT + inset(t), EAVE - DEEP * t, slope(t) + up), at(RIGHT - inset(t), EAVE - DEEP * t, slope(t) + up)] for t, up in ((a, -1.2), (a, 1.0), (b, -0.4))]
        s.use(P.tile((k * 2) % 3)).sheet(rows, smooth=False)
        for side, edge in ((1, LEFT), (-1, RIGHT)):  # the hipped ends
            rows = [[at(edge + side * inset(t), RIDGE, slope(t) + up), at(edge + side * inset(t), EAVE - DEEP * t, slope(t) + up)] for t, up in ((a, -1.2), (a, 1.0), (b, -0.4))]
            s.sheet(rows, smooth=False)
    s.done(PAVING)
    s = Built("roof-rows", 2)
    many = round((RIGHT - LEFT) / PITCH / 2) * 2
    step = (RIGHT - LEFT) / many
    for n in range(1, many):
        x = LEFT + n * step
        top = min(1, (x - LEFT) / HIP, (RIGHT - x) / HIP)
        if top > 0.03:
            tiles_down(s, lambda t: at(x, EAVE - DEEP * t, slope(t) + 1.4), top, n * 7 % 5)
        if abs(x - MIDDLE) > GABLE[0]:
            eave_tile(s, x, EAVE + 1, LOW + 1.4)
    for side, edge in ((1, LEFT), (-1, RIGHT)):
        for n in range(1, round(DEEP / PITCH * 1.5)):
            y = EAVE - n * PITCH / 1.5
            tiles_down(s, lambda t: at(edge + side * HIP * t, y, slope(t) + 1.4), min(1, (EAVE - y) / DEEP), n)
    s.done(THING)


def eave_tile(s, x, y, up):
    """The round face that ends a row, a ring and a boss on it."""
    for r, out, tone in ((ROLL + 1.3, 1.2, 0), (ROLL - 0.2, 1.6, 2), (1.3, 2.4, 1)):
        s.use(P.tile(tone)).tube([at(x, y, up), at(x, y + out, up)], r / 100, 14)


def ridges():
    """The ridge along the top and the four down the hips, each ending in a
    curled tile."""
    s = Built("roof-ridge", 3)
    x0, x1 = LEFT + HIP, RIGHT - HIP
    s.use(P.tile(1)).block(x0 - 4, x1 + 4, RIDGE - 6, RIDGE + 6, HIGH - 3, HIGH + 9, 0.01)
    s.use(P.plain("#d8d4c8", "#c5c1b5")).block(x0 - 3, x1 + 3, RIDGE - 6.6, RIDGE + 6.6, HIGH + 1, HIGH + 3.2, 0.002)
    s.use(P.tile(0)).rod([(x0 - 8, RIDGE, HIGH + 11), (x1 + 8, RIDGE, HIGH + 11)], 5, 12)
    for side, edge in ((1, LEFT), (-1, RIGHT)):
        down = [(edge + side * HIP * t, EAVE - DEEP * t, slope(t) + 4 + 6 * (1 - t) ** 6) for t in np.linspace(0, 1, 16)]
        behind = [(edge + side * HIP * t, RIDGE, slope(t) + 4) for t in np.linspace(0, 1, 16)]
        s.use(P.tile(1)).rod(behind, 4, 8)
        s.use(P.tile(1)).rod(down, 5.5, 10)
        s.use(P.tile(0)).rod([(x, y, up + 4.5) for x, y, up in down], 3.6, 10)
        for x, y, up in (down[0], (x0 - 8 if side > 0 else x1 + 8, RIDGE, HIGH + 9)):
            finial(s, x, y + 2, up, side)
    s.done(THING)


def finial(s, x, y, up, side):
    """A ridge's end: a shield with two curls."""
    s.use(P.tile(2)).tube([at(x, y - 3, up + 4), at(x, y + 3, up + 4)], 0.085, 16)
    s.use(P.tile(0)).tube([at(x, y + 3, up + 4), at(x, y + 4.2, up + 4)], 0.055, 14)
    for way in (-1, 1):
        curl = [(x + way * (6 + 4 * math.sin(t)), y, up + 9 + 3.4 * t - 1.3 * t * t * 0.3) for t in np.linspace(0, 2.6, 9)]
        s.use(P.tile(1)).rod(curl, 1.9, 7)


def eaves():
    """White-tipped rafters under the edge, and the boards they carry."""
    s = Built("roof-eaves", 4).use(P.dark())
    s.block(LEFT + 6, RIGHT - 6, WALL - 6, EAVE - 2, LOW - 5, LOW - 1, 0.008)
    s.use(P.cedar(0)).block(LEFT, RIGHT, EAVE - 3, EAVE, LOW - 4, LOW, 0.006)
    s.done(THING)
    s = Built("rafters", 5)
    for k in range(-43, 44):
        x = MIDDLE + k * 20
        s.use(P.cedar(2)).block(x - 2.4, x + 2.4, WALL, EAVE - 5, LOW - 11, LOW - 5, 0.005)
        s.use(P.plain("#efe6d2", worn=0)).block(x - 2.5, x + 2.5, EAVE - 5, EAVE - 4, LOW - 11.1, LOW - 4.9, 0.002)
    s.done(THING)


def curve(v, up=0.0):
    """The gable's line at v, -1 to 1: a hump that flares out flat at its ends."""
    half, high, _ = GABLE
    hump = (0.5 + 0.5 * math.cos(math.pi * v)) ** 0.85
    return MIDDLE + half * v, LOW + 3 + high * hump + 5 * max(0, abs(v) - 0.80) / 0.20 + up


def gable():
    """A curved gable over the alcove, a lacquered board along its edge, gilt
    where the board's two halves meet."""
    _, high, out = GABLE
    front, n = EAVE + out, 60
    line = np.linspace(-1, 1, n + 1)
    back = RIDGE + 30
    s = Built("gable-pans", 6).use(P.tile(2))
    s.sheet([[at(x, front, up), at(x, back, up)] for x, up in (curve(v) for v in line)], smooth=True)
    s.done(PAVING)
    s = Built("gable-rows", 7)
    for k in range(-10, 11):
        v = k / 10.3
        x, up = curve(v, 1.4)
        points = [(x, y, up) for y in np.linspace(front, back, 14)]
        s.use(P.tile((k + 20) % 3)).rod(points, ROLL, 7)
        eave_tile(s, x, front + 1, up)
    s.use(P.tile(1)).rod([(MIDDLE, front - 4, curve(0)[1] + 4), (MIDDLE, back, curve(0)[1] + 4)], 5.5, 12)
    finial(s, MIDDLE, front, curve(0)[1] + 4, 1)
    s.done(THING)
    s = Built("gable-board", 8)
    wall = [at(*_on(curve(v, -3), front - 4)) for v in line] + [at(x, front - 4, LOW - 6) for x in (MIDDLE + GABLE[0] * 0.9, MIDDLE - GABLE[0] * 0.9)]
    s.use(P.plaster()).add(wall, [tuple(range(len(wall)))[::-1]])
    for low, top, y, colour in ((-13, -2, front - 2, P.lacquer()), (-15.5, -13, front - 1, P.brass())):
        band = [[at(*_on(curve(v, e), y)) for v in line] for e in (top, low)]
        under = [[at(*_on(curve(v, low), d)) for v in line] for d in (y, y - 6)]
        s.use(colour).sheet(band, smooth=False).sheet(under, smooth=False)
    s.use(P.dark())  # the tie beam the gable stands on, and its king post
    s.block(MIDDLE - GABLE[0] * 0.90, MIDDLE + GABLE[0] * 0.90, front - 6, front - 2.5, LOW - 8, LOW + 2, 0.012)
    s.block(MIDDLE - 5, MIDDLE + 5, front - 5, front - 3, LOW + 2, LOW + high - 9, 0.01)
    pendant(s, front, LOW + high - 10)
    s.done(THING)


def _on(spot, y):
    return spot[0], y, spot[1]


def pendant(s, y, up):
    """The gilt ornament that hangs where the boards meet: three lobes and a boss."""
    s.use(P.brass())
    for dx, dz, r in ((-6, 0, 6), (6, 0, 6), (0, -8, 6.5), (0, 1, 7)):
        s.ball(at(MIDDLE + dx, y, up + dz), r / 100, (1, 0.28, 1), 3)
    s.use(P.plain("#b9822f", metal=0.4, rough=0.35, worn=0)).ball(at(MIDDLE, y + 2.5, up - 1), 0.032, (1, 0.6, 1), 2)


def stand():
    for thing in (main_slope, ridges, eaves, gable):
        thing()
