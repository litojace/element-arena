"""The Sky Terrace, where the Peaks' road ends: a deck of dressed stone up a
few steps, the ritual circle round the Keeper's stop, a parapet with the sky
past it."""
import math

import numpy as np

import kit
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue
from paving import flags, round_floor

from . import palette as P
from .land import DECK, DECK_BACK, DECK_FRONT, UNDER, stone
from .props import brazier

CIRCLE = 1.22          # the ritual circle's radius
FIRE_RING = 1.50       # and the festival ring's
PIERS = 2.62           # from one of the parapet's braziers to the next
PARAPET = 0.34


def bronze():
    return hue(P.BRONZE, second="#efc680", rough=0.4, metal=0.45, worn=0.4, vary=0)


def ring_floor(x, y, r, banded):
    """Stone rings round a middle, with a band of bronze or a raised kerb."""
    round_floor(x, y, [(r * k, n) for k, n in ((0.20, 5), (0.42, 9), (0.62, 14), (0.82, 20), (1.0, 28))], stone, up=0.016 if banded else 0.05)
    s = Shape("floor-ring")
    circle = lambda k, z: [(x + k * math.cos(a), y + k * math.sin(a), z) for a in [i * math.tau / 72 for i in range(73)]]
    if banded:
        for k in (0.80, 0.84):
            s.use(bronze()).tube(circle(r * k, 0.016), 0.014, 6)
    else:
        s.use(stone(1)).sheet([circle(r, -0.02), circle(r, 0.05)])
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def deck(terrain, stop):
    tones = [hue(c, second=d, mottle=0.16, grain=10, bump=0.3, worn=0.45, vary=0) for c, d in ((P.STONE, P.STONE_LIT), (P.STONE_DARK, P.STONE), (P.STONE_LIT, P.STONE), ("#9a8496", P.STONE))]
    x1 = terrain.x1
    flags(terrain, DECK, x1, lambda x: DECK_FRONT + 0.2 - float(terrain.road_y(x)), lambda x: DECK_BACK - float(terrain.road_y(x)), 13, 0.92, tones, 720)
    s = Shape("terrace-wall", 2)
    # its near wall, in three courses under a coping
    for j in range(3):
        x = DECK - s.rnd.uniform(0, 0.2)
        while x < x1:
            w = s.rnd.uniform(0.26, 0.5)
            a = max(DECK, x)
            s.use(stone(s.rnd.randrange(2))).box(((a + x + w) / 2, DECK_FRONT + 0.14, -0.10 - 0.155 * j - 0.075), (x + w - a - 0.012, 0.26, 0.146), 0.018)
            x += w
    x = DECK
    while x < x1:
        s.use(stone(2)).box((x + 0.39, DECK_FRONT + 0.10, -0.035), (0.77, 0.40, 0.10), 0.016)
        x += 0.78
    # the step up from the road
    y, half = float(terrain.road_y(DECK)), float(terrain.road_half(DECK)) + 0.10
    for i in range(3):
        s.use(stone(2 - i)).box((DECK - 0.44 + 0.17 * i, y, -0.22 + 0.075 * i - 0.26), (0.36, 2 * half, 0.60), 0.016)
    for side in (-1, 1):  # between two low walls
        s.use(stone(1)).box((DECK - 0.29, y + side * (half + 0.06), -0.32), (0.68, 0.16, 0.66), 0.018)
        s.use(stone(2)).box((DECK - 0.29, y + side * (half + 0.06), 0.02), (0.74, 0.21, 0.05), 0.012)
    for i in range(12):  # and the deck's west edge
        yy = DECK_FRONT + 0.35 + i * (DECK_BACK - DECK_FRONT - 0.3) / 12
        s.use(stone(2)).box((DECK + 0.02, yy + 0.25, -0.36), (0.16, 0.52, 0.74), 0.014)
    # the parapet
    x = DECK
    while x < x1:
        for j in range(2):
            s.use(stone((j + int(x * 7)) % 3)).box((x + 0.2 + 0.1 * j, DECK_BACK + 0.12, 0.08 + 0.15 * j), (0.39, 0.20, 0.145), 0.016)
        s.use(stone(2)).box((x + 0.2, DECK_BACK + 0.12, PARAPET), (0.40, 0.28, 0.06), 0.012)
        x += 0.4
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    small = brazier(False, 9)
    x = stop + PIERS
    while x < x1:
        kit.stand(small, (x, DECK_BACK + 0.04, 0.0), 0.62, 0, THING)
        x += PIERS / 2 * 2
