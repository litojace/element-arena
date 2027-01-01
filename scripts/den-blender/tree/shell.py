"""The cabin: upright planks round a round window's hole, a top beam, the
owner's roof (planks on squared rafters, a tie beam under them, an opening
round the trunk), a plank floor."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, PAVING, THING
from kit import Shape, hue
from room import EYE, FOOT_ROW, MIDDLE, UNIT, WALL, across, up
from woodwork import CEILING_FRONT, SIDE, beams, molding, plank_floor

from . import palette as P

WINDOW, HOLE = (430.0, 300.0), 113.0      # the round window; the wall's hole, under its frame
ROOF = EYE + 300.75 * UNIT                # the boards' underside
BEAM = (0.95, EYE + 246 * UNIT, EYE + 270.75 * UNIT)  # how far (1 is the wall), from, to
RAFTERS = tuple(x * UNIT for x in (-1343, -1008, -673, -338, -3, 332, 667, 1002, 1337))
TIE = (0.525, 0.56, EYE + 244 * UNIT)     # near, far, underside
TRUNK = (537.5 * UNIT, 0.86 * WALL)       # where the trunk stands
OPENING = 96 * UNIT


def wall():
    r = np.random.default_rng(3)
    s = Shape("wall", 3)
    # Built lying down, along the grain, then stood up: x here is the world's
    # height and -z its x.
    lay = lambda ring: [(up(row), -across(a)) for a, row in ring]
    u, end = MIDDLE - SIDE / UNIT, MIDDLE + SIDE / UNIT
    s.use(hue("#4a2d1b", worn=0, vary=0))  # what shows between the planks
    for ring in _round_the_hole(u, end, 78.0, 462.0):
        s.slab(lay(ring), WALL + 0.07, WALL + 0.08)
    while u < end:
        wide = float(r.uniform(58, 82))
        s.use(P.upright(int(r.integers(4))))
        proud = float(r.uniform(-0.008, 0.008))
        for ring in _round_the_hole(u + 0.7, u + wide - 0.7, 78.0, 462.0):
            s.slab(lay(ring), WALL + proud, WALL + 0.07)
        s.use(P.iron())
        for x in (u + 9, u + wide - 9):
            for row in (132, 424):
                if math.dist((x, row), WINDOW) > 134:
                    s.ball((up(row), WALL + proud, -across(x)), 0.016, (1, 0.5, 1), 2)
        u += wide
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING).rotation_euler = (0, -math.pi / 2, 0)
    molding("skirting", P.dark(), FOOT_ROW, [(9, -1), (9, 18), (6, 22), (0, 23)])


def _round_the_hole(a, b, top, foot):
    """A plank from a to b, whole or as what the hole leaves of it."""
    (cx, cy), n = WINDOW, 24
    x0, x1 = max(a, cx - HOLE), min(b, cx + HOLE)
    if x0 >= x1:
        return [[(a, foot), (b, foot), (b, top), (a, top)]]
    xs = [x0 + (x1 - x0) * k / n for k in range(n + 1)]
    rise = [math.sqrt(max(0.0, HOLE ** 2 - (x - cx) ** 2)) for x in xs]
    over, under = ([(x, cy + way * h) for x, h in zip(xs, rise)] for way in (-1, 1))
    if a < x0 and b > x1:  # the hole lies whole in it: a slit joins it to the plank's foot
        return [[(a, foot), (cx, foot)] + under[n // 2::-1] + over + under[:n // 2 - 1:-1] + [(cx, foot), (b, foot), (b, top), (a, top)]]
    if a < x0:
        return [[(b, foot)] + under[::-1] + over + [(b, top), (a, top), (a, foot)]]
    if b > x1:
        return [[(a, top)] + over + under[::-1] + [(a, foot), (b, foot), (b, top)]]
    return [over + [(b, top), (a, top)], [(a, foot), (b, foot)] + under[::-1]]


def top_beam():
    away, low, high = BEAM
    s = Shape("top-beam", 5).use(P.beam())
    s.box((0, (away * WALL + WALL) / 2, (low + high) / 2), (2 * SIDE, WALL * (1 - away), high - low), 0.018)
    s.box((0, WALL * 0.985, (high + ROOF) / 2), (2 * SIDE, 0.1, ROOF - high + 0.02), 0.002)
    s.use(P.iron())
    for x in RAFTERS:  # a bolt under each rafter
        s.ball((x, away * WALL, (low + high) / 2), 0.034, (1, 0.5, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-top-beam"


def roof():
    """Boards across the room, cut to a round opening where the trunk goes
    through, with a rim of bent wood."""
    s = Shape("roof", 6)
    x, y = TRUNK
    wide, back, k = 0.30, WALL + 0.1, 0
    while back > CEILING_FRONT:
        front = back - wide + 0.010
        s.use(P.roof(k))
        gap = [math.sqrt(max(0.0, OPENING ** 2 - (q - y) ** 2)) for q in np.linspace(front, back, 9)]
        z0, z1 = ROOF + 0.002 * (k % 2), ROOF + 0.05
        if max(gap) == 0:
            _board(s, [(-SIDE, front), (SIDE, front), (SIDE, back), (-SIDE, back)], z0, z1)
        else:
            ys = np.linspace(front, back, 9)
            _board(s, [(-SIDE, front)] + [(x - g, q) for g, q in zip(gap, ys)] + [(-SIDE, back)], z0, z1)
            _board(s, [(SIDE, back)] + [(x + g, q) for g, q in zip(gap[::-1], ys[::-1])] + [(SIDE, front)], z0, z1)
        back -= wide
        k += 1
    s.use(P.dark())
    ring = lambda q, z: [(x + q * math.cos(a), y + q * math.sin(a), z) for a in np.linspace(0, math.tau, 65)]
    s.sheet([ring(OPENING + 0.075, ROOF), ring(OPENING + 0.075, ROOF - 0.035), ring(OPENING, ROOF - 0.035), ring(OPENING, ROOF + 0.12)], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-boards"
    _crown()
    beams(ROOF + 0.005, RAFTERS, 48 * UNIT, 30 * UNIT, P.rafter)
    near, far, low = TIE
    tie = Shape("tie", 7)
    tie.use(P.beam()).box((0, (near + far) / 2 * WALL, (low + ROOF) / 2), (2 * SIDE, (far - near) * WALL, ROOF - low), 0.02)
    for x in RAFTERS:
        _strap(tie, x)
    kit.stand(tie.mesh(), (0, 0, 0), index=THING).name = "ceiling-tie"


def _strap(s, x):
    """An iron strap round the tie beam where it carries a rafter, bolted in
    front."""
    near, far, low = TIE
    wide, front = 30 * UNIT, near * WALL
    s.use(P.iron())
    s.box((x, front - 0.008, (low + ROOF) / 2), (wide, 0.018, ROOF - low), 0.003)
    s.box((x, (near + far) / 2 * WALL, low - 0.008), (wide, (far - near) * WALL + 0.034, 0.018), 0.003)
    for z in (0.28, 0.72):
        s.ball((x, front - 0.020, low + (ROOF - low) * z), 0.022, (1, 0.5, 1), 3)


def _crown():
    """The tree's crown over the opening, out of sight: no sun comes in by it
    to lay a stray scrap of light on a rafter."""
    x, y = TRUNK
    crown = Shape("ceiling-crown", 8).use(P.dark()).box((x, y, ROOF + 1.4), (6, 6, 0.1), 0.01)
    crown = kit.stand(crown.mesh(), (0, 0, 0), index=GROUND)
    crown.name = "ceiling-crown"
    crown.visible_camera = crown.visible_diffuse = crown.visible_glossy = False


def _board(s, outline, z0, z1):
    n = len(outline)
    s.add([(x, y, z) for z in (z0, z1) for x, y in outline], [tuple(range(n))[::-1], tuple(range(n, 2 * n)), *((i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n))])


def build():
    wall()
    top_beam()
    roof()
    plank_floor(P.boards(), hue("#3f2616", worn=0, vary=0), seed=12)
