"""The hut: a thatched roof that rises toward us on bamboo rafters, a wall of
stacked bamboo with the window's opening, a woven skirting under its rail, and
the beach's own sand for a floor."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, PAVING, THING
from kit import Shape
from mathutils import noise
from pictures import places
from room import FOOT_ROW, MIDDLE, UNIT, WALL, across, up
from woodwork import NEAR, SIDE

from . import palette as P
from .bamboo import lashing, pole
from .thatch import blade

OPENING = places("beach")["window"]
POST = 11.0                                # the window's posts, half their width
ROOF_ROW, RISE = 60.0, 0.24                # where the thatch meets the wall; how it climbs toward us
RAFTERS = tuple(MIDDLE + 335 * k for k in range(-4, 5))
RAFTER, BATTEN = 17 * UNIT, 7.5 * UNIT     # half as thick as they are
BATTENS = tuple(WALL - 0.55 * k for k in range(1, 10))
FRONT = 4.2                                # how near us the roof is built
CULM = 1.55
PLATE = (91.0, 15.0)                       # the pole the rafters rest on: its row, half its height
RAIL = (408.0, 9.0)


def roof(y):
    """The height of the thatch's underside, `y` away from us."""
    return up(ROOF_ROW) + RISE * (WALL - y)


def wall():
    s = Shape("wall", 3)
    tones = [P.bamboo(i) for i in range(4)]
    r, row, k = 9.6, 100.0, 0
    left, right = across(OPENING["x0"] - POST), across(OPENING["x1"] + POST)
    while row < FOOT_ROW:
        z = up(row)
        cut = OPENING["y0"] - r < row < OPENING["y1"] + r
        for a, b in (((-SIDE, left), (right, SIDE)) if cut else ((-SIDE, SIDE),)):
            pole(s, (a, WALL + r * UNIT, z), (b, WALL + r * UNIT, z), r * UNIT * 1.02, CULM, tones, P.joint(), s.rnd.uniform(0.1, 0.95))
        row += 2 * r * 0.985
        k += 1
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("wall-back").use(P.dark())
    x0, x1 = OPENING["x0"] - POST, OPENING["x1"] + POST
    ends = (MIDDLE - SIDE / UNIT, MIDDLE + SIDE / UNIT)
    for u0, u1, r0, r1 in ((ends[0], x0, 40, 470), (x1, ends[1], 40, 470), (x0, x1, 40, OPENING["y0"] - 8), (x0, x1, OPENING["y1"] + 8, 470)):
        s.box(((across(u0) + across(u1)) / 2, WALL + 0.16, (up(r0) + up(r1)) / 2), ((u1 - u0) * UNIT, 0.05, (r1 - r0) * UNIT), 0)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def skirting():
    """Cane woven over and under, between the rail and the sand."""
    s = Shape("skirting", 4)
    cell, slat = 22.0, 22.0 / 3
    u, i = MIDDLE - SIDE / UNIT, 0
    while u < MIDDLE + SIDE / UNIT:
        under_the_sill = OPENING["x0"] - POST < u + cell / 2 < OPENING["x1"] + POST
        for j in range(1 if under_the_sill else 0, 3):
            row = 414 + cell * (j + 0.5)
            for k in (-1, 0, 1):
                over = (i + j) % 2
                at = (across(u + cell / 2 + (0 if over else k * slat)), WALL - 3.5 * UNIT, up(row + (k * slat if over else 0)))
                size = ((cell + 2) * UNIT, 3 * UNIT, (slat - 0.9) * UNIT) if over else ((slat - 0.9) * UNIT, 3 * UNIT, (cell + 2) * UNIT)
                s.use(P.cane(over)).box(at, size, 0.007)
        u += cell
        i += 1
    s.use(P.dark()).box((0, WALL - 0.5 * UNIT, up(451)), (2 * SIDE, 1.5 * UNIT, 24 * UNIT), 0)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("rail", 5)
    row, r = RAIL
    tones = [P.bamboo(i) for i in (0, 2)]
    for a, b in ((-SIDE, across(OPENING["x0"] - 2 * POST)), (across(OPENING["x1"] + 2 * POST), SIDE)):
        pole(s, (a, WALL - 8 * UNIT, up(row)), (b, WALL - 8 * UNIT, up(row)), r * UNIT, CULM, tones, P.joint())
    s.use(P.rope())
    for u in (-228, 86, 700, 1330, 1764):
        lashing(s, (across(u), WALL - 8 * UNIT, up(row)), (1, 0, 0), r * UNIT, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def plate():
    s = Shape("plate", 6)
    row, r = PLATE
    pole(s, (-SIDE, WALL - r * UNIT, up(row)), (SIDE, WALL - r * UNIT, up(row)), r * UNIT, CULM * 1.2, [P.bamboo(i) for i in (1, 3)], P.joint())
    kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-plate"


def rafters():
    way = (0, -1, RISE)
    for k, u in enumerate(RAFTERS):
        s = Shape(f"rafter{k}", k)
        x, drop = across(u), RAFTER + 2 * BATTEN
        at = lambda y: (x, y, roof(y) - drop)
        pole(s, at(WALL + 0.05), at(FRONT), RAFTER, 1.7, [P.old_bamboo(i) for i in range(3)], P.joint())
        s.use(P.rope())
        for y in BATTENS[1::2]:
            if y > FRONT:
                lashing(s, at(y), way, RAFTER, 5, 0.12)
        lashing(s, (x, WALL - PLATE[1] * UNIT, up(PLATE[0])), (1, 0, 0), PLATE[1] * UNIT, 7, 0.13)
        kit.stand(s.mesh(), (0, 0, 0), index=THING).name = f"ceiling-rafter{k}"
    s = Shape("battens", 9)
    for y in BATTENS:
        if y > FRONT:
            pole(s, (-SIDE, y, roof(y) - BATTEN), (SIDE, y, roof(y) - BATTEN), BATTEN, 1.3, [P.old_bamboo(i) for i in range(3)], P.joint(), s.rnd.random())
    kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-battens"


def thatch():
    """Course over course: each hides the foot of the next one in."""
    s = Shape("thatch", 10)
    course, long, step = 0.42, 0.62, 0.034
    y = WALL + 0.1
    while y > FRONT - long:
        for i in range(round(2 * SIDE / step)):
            x = -SIDE + (i + s.rnd.random()) * step
            a, b = y + s.rnd.uniform(-0.05, 0.05), y - long + s.rnd.uniform(-0.07, 0.07)
            lift = s.rnd.uniform(0.0, 0.035)
            blade(s, (x, a, roof(a) + 0.01 + lift), (x + s.rnd.uniform(-0.05, 0.05), b, roof(b) + 0.075 + lift), 0.048, (0, 0, -1))
        y -= course
    s.use(P.dark())
    s.sheet([[(x, q, roof(q) + 0.14) for x in (-SIDE, SIDE)] for q in (WALL + 0.2, FRONT - 0.7)], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-thatch"


def sand():
    """Smoothed by feet, with the wind's low ripples to the sides and a little
    drift against the wall."""
    s = Shape("sand", 11).use(P.sand())
    ys = np.concatenate([np.linspace(NEAR, 5.6, 150), np.linspace(5.62, WALL + 0.02, 90)])
    xs = np.linspace(-SIDE, SIDE, 280)

    def height(x, y):
        by_the_mat = min(1.0, max(0.0, max(abs(x) - 2.2, abs(y - 4.3) - 1.7)) / 0.7)
        bend = noise.noise((x * 0.5, y * 0.5, 0)) * 2.2
        ripple = 0.010 * math.sin(y * 15 + bend * 3 + 0.5 * math.sin(x * 1.3))
        dune = 0.022 * noise.noise((x * 0.9, y * 0.9, 7))
        drift = 0.055 * math.exp(-(WALL - y) / 0.10) * (0.7 + 0.5 * noise.noise((x * 2.2, 0, 3)))
        return -0.012 + by_the_mat * (ripple + dune - 0.012) + drift
    s.sheet([[(x, y, height(x, y)) for x in xs] for y in ys])
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def build():
    for part in (wall, skirting, plate, rafters, thatch, sand):
        part()
