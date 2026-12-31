"""The Conductor Ring: its two plated terraces over the yards with the gate and
the great stair up them, and the deck where the road ends."""
import math

import kit
import lamps
from kinds import PAVING, THING
from kit import Shape, hue
from paving import flags
from terraces import bed, climb

from . import palette as P
from .land import DECK, RING_DECK
from .machines import CROWN, barrier, coil, torus
from .sparks import bolt, licks

LOW, HIGH = (3.80, 0.62), (4.35, 0.98)     # each terrace: its near face, how high it is
WALL_END, SET_BACK, FAR_SIDE = 42.35, 0.74, 5.3
STAIR_HALF, STAIR_FOOT, TREADS = 1.06, 2.62, 12
COPPER_RING = 1.62


def face(s, x0, x1, y, z0, z1, far):
    """A terrace of riveted plates under a pale lip."""
    x = x0
    while x < x1 - 0.05:
        w = min(0.62, x1 - x)
        s.use(P.steel(s.rnd.choice((0, 0, 2)))).box((x + w / 2, (y + far) / 2, (z0 + z1) / 2), (w - 0.012, far - y, z1 - z0), 0.010)
        s.use(P.steel(1))
        for z in [z0 + 0.08 + k * 0.105 for k in range(int((z1 - z0 - 0.1) / 0.105))]:
            s.ball((x + 0.045, y - 0.002, z), 0.013, (1, 0.6, 1), 1)
        x += w
    s.use(P.steel(1)).box(((x0 + x1) / 2, (y + far) / 2 - 0.03, z1), (x1 - x0 + 0.05, far - y + 0.05, 0.05), 0.012)


def gate(s, x):
    """The yard's two steel leaves, shut, under one lamp."""
    y, half, tall = LOW[0] - 0.05, 0.58, 0.84
    s.use(P.iron()).box((x, y + 0.20, tall / 2 + 0.04), (2 * half + 0.24, 0.50, tall + 0.08), 0.014)
    P.hazard(s, x - half - 0.12, x + half + 0.12, y - 0.056, tall - 0.02, 0.10, 0.14)
    for side in (-1, 1):
        cx = x + side * half / 2
        s.use(P.steel(0)).box((cx, y - 0.06, tall / 2 - 0.02), (half - 0.02, 0.04, tall - 0.04), 0.008)
        s.use(P.steel(1))
        for z in (0.21, 0.56):
            for u, v, a, b in ((0, 0.13, half - 0.14, 0.022), (0, -0.13, half - 0.14, 0.022), (-half / 2 + 0.08, 0, 0.022, 0.28), (half / 2 - 0.08, 0, 0.022, 0.28)):
                s.box((cx + u, y - 0.085, z + v), (a, 0.018, b), 0.004)
        s.use(P.copper()).tube([(x + side * 0.055, y - 0.11, 0.32), (x + side * 0.055, y - 0.11, 0.50)], 0.016, 7)
    s.use(P.lit(P.BULB, 1.05)).ball((x, y - 0.06, tall + 0.14), 0.040, n=3)
    lamps.light((x, y - 0.35, tall + 0.10), 5, "#ffc460")


def stair(s, x):
    """The great stair, every flight of it alight."""
    deep, high = (HIGH[0] - STAIR_FOOT) / TREADS, HIGH[1] / TREADS
    for i in range(TREADS):
        y, z = STAIR_FOOT + i * deep, (i + 1) * high
        s.use(P.plain("#7d5a4c")).box((x, y + deep, z - high / 2 - 0.01), (2 * STAIR_HALF, 2 * deep, high + 0.01), 0.004)
        s.use(P.plain("#e0a552", second="#f7d28c", rough=0.4, worn=0.4)).box((x, y + deep - 0.01, z - 0.010), (2 * STAIR_HALF, 2 * deep + 0.02, 0.028), 0.006)
    for side in (-1, 1):
        rail = [(x + side * (STAIR_HALF + 0.07), STAIR_FOOT + u * (HIGH[0] - STAIR_FOOT), u * HIGH[1]) for u in (0, 0.5, 1)]
        for i in range(TREADS):  # its cheeks
            y, z = STAIR_FOOT + (i + 0.5) * deep, (i + 1) * high + 0.05
            s.use(P.steel(0)).box((x + side * (STAIR_HALF + 0.07), y, z / 2), (0.13, deep + 0.01, z), 0.008)
        s.use(P.copper()).tube([(a, b, c + 0.32) for a, b, c in rail], 0.024, 9)
        for i in range(0, TREADS + 1, 2):
            y, z = STAIR_FOOT + i * deep, i * high
            s.use(P.iron()).tube([(rail[0][0], y, z), (rail[0][0], y, z + 0.38)], 0.018, 7)
            s.use(P.lit(P.BULB, 1.05)).ball((rail[0][0], y, z + 0.41), 0.040, n=2)
    P.hazard(s, x - STAIR_HALF - 0.13, x + STAIR_HALF + 0.13, STAIR_FOOT - 0.02, 0.0, 0.045, 0.12)
    for u in (0.15, 0.6):
        for side in (-1, 1):
            lamps.light((x + side * 0.7, STAIR_FOOT + u * 1.5 - 0.35, u * HIGH[1] + 0.55), 4, "#ffc860", 0.15)


def wall(x0, gate_x, stair_x):
    s = Shape("ringWall", 4)
    upper = x0 + SET_BACK
    face(s, x0, WALL_END, LOW[0], -0.05, LOW[1], FAR_SIDE)
    face(s, upper, WALL_END, HIGH[0], LOW[1], HIGH[1], FAR_SIDE)
    P.hazard(s, x0, WALL_END, LOW[0] - 0.012, 0.0, 0.08, 0.14)
    gate(s, gate_x)
    stair(s, stair_x)
    for a, b in ((upper + 0.06, stair_x - STAIR_HALF - 0.12), (stair_x + STAIR_HALF + 0.12, WALL_END)):
        barrier(s, a, b, HIGH[0] + 0.16, HIGH[1] + 0.02, 0.62, 0.55)
    x = upper + 0.35
    while x < WALL_END - 0.2:
        if abs(x - gate_x) > 0.85 and abs(x - stair_x) > 1.4:
            s.use(P.iron()).box((x, HIGH[0] - 0.04, 0.86), (0.08, 0.07, 0.035), 0.006)
            s.use(P.lit(P.BULB, 1.05)).ball((x, HIGH[0] - 0.05, 0.825), 0.028, n=2)
            lamps.light((x, HIGH[0] - 0.22, 0.76), 1.1, "#ffc460")
        x += 1.18
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    small = coil(1)
    for i, x in enumerate((gate_x - 1.30, gate_x + 1.32, stair_x - 1.72, stair_x + 1.72)):
        kit.stand(small, (x, HIGH[0] + 0.52, HIGH[1] + 0.02), 0.40, 0, THING)
        licks((x, HIGH[0] + 0.46, HIGH[1] + 0.02 + 0.40 * CROWN), 0.24, "west", 40 + i, 3)


def deck(terrain, stop):
    """Brushed plates up a few steps, the copper ring let into them."""
    x1 = terrain.x1
    mid = lambda x: float(terrain.road_y(x))
    flags(terrain, DECK, x1, lambda x: RING_DECK.front + 0.10 - mid(x), lambda x: RING_DECK.back - mid(x), 9, 1.25, [P.steel(0), P.steel(2), P.steel(0), P.steel(1)], 830, 0.016)
    s = Shape("ringDeck", 5)
    bed(s, RING_DECK, x1, hue(P.JOINT, worn=0, vary=0), 0.26)
    f = RING_DECK.front
    x = DECK
    while x < x1:
        s.use(P.steel(s.rnd.choice((0, 2)))).box((x + 0.45, f + 0.10, -0.32), (0.888, 0.20, 0.56), 0.012)
        s.use(P.steel(1))
        for z in (-0.16, -0.30, -0.44):
            s.ball((x + 0.06, f - 0.002, z), 0.016, (1, 0.6, 1), 1)
        x += 0.9
    P.hazard(s, DECK, x1, f - 0.014, -0.10, 0.09, 0.16)
    s.use(P.steel(1)).box(((DECK + x1) / 2, f + 0.06, 0.0), (x1 - DECK, 0.18, 0.035), 0.008)
    s.box((DECK + 0.02, (f + RING_DECK.back) / 2, -0.36), (0.12, RING_DECK.back - f, 0.75), 0.012)
    climb(s, RING_DECK, mid(DECK), float(terrain.road_half(DECK)) + 0.10, lambda n: P.steel((2, 0, 1)[n]))
    # the low wall at its back, the copper barrier on it
    x = DECK
    while x < x1:
        s.use(P.steel(0)).box((x + 0.37, RING_DECK.back + 0.10, 0.12), (0.735, 0.20, 0.26), 0.014)
        x += 0.75
    s.use(P.steel(1)).box(((DECK + x1) / 2, RING_DECK.back + 0.10, 0.26), (x1 - DECK, 0.26, 0.04), 0.010)
    barrier(s, DECK, x1, RING_DECK.back + 0.10, 0.27, 0.80, 0.98)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)

    floor = Shape("copperRing", 6)
    y = mid(stop)
    floor.use(P.iron())
    torus(floor, COPPER_RING, 0.075, -0.030, (stop, y), 72)
    floor.use(P.copper())
    torus(floor, COPPER_RING, 0.050, 0.012, (stop, y), 72)
    torus(floor, COPPER_RING * 0.82, 0.020, 0.012, (stop, y), 72)
    for i in range(12):
        a = i * math.tau / 12
        floor.use(P.steel(1)).ball((stop + COPPER_RING * 0.91 * math.cos(a), y + COPPER_RING * 0.91 * math.sin(a), 0.012), 0.030, (1, 1, 0.5), 2)
    kit.stand(floor.mesh(), (0, 0, 0), index=PAVING)
    lamps.light((stop - 1.5, y + 0.2, 0.7), 9, P.WEST, 0.3)
    lamps.light((stop + 1.5, y + 0.2, 0.7), 8, P.EAST, 0.3)


def current(placements, foot):
    """The current that leaps between the Ring's two great coils."""
    tips = []
    for i, p in enumerate(sorted((p for p in placements if p["kind"] == "ringCoil"), key=lambda p: p["x"])):
        x, y, z = foot(p)
        tips.append((x, y - 0.10, z + CROWN * p["k"]))
        licks(tips[-1], 0.50, ("west", "east", "west")[i], 60 + i, 4)
    (ax, ay, az), (bx, by, bz) = tips[:2]
    meet = ((ax + bx) / 2, ay - 0.05, max(az, bz) + 0.22)
    bolt((ax + 0.2, ay, az + 0.05), meet, "west", 0.036, 71, 4)
    bolt((bx - 0.2, by, bz + 0.05), meet, "east", 0.036, 74, 4)
