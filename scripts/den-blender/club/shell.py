"""The room itself: papered wall over a wainscot, crown, boarded ceiling on
its beams, plank floor."""
import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, PAVING, THING
from kit import Shape, hue
from room import UNIT, WALL, across, on_wall, up

from . import palette as P

SIDE = 10.5          # how far the room goes to each side
NEAR = 1.0           # and toward us
CEILING_ROW = 70.0   # where the ceiling meets the wall
CEILING = up(CEILING_ROW)
RAIL_ROW = 338.0     # the wainscot's top
OPENING = (226, 522, 132, 332)  # the window's hole in the wall: across, rows
THICK = 26 * UNIT
BEAMS = tuple(range(-9, 10, 2))
BEAM_WIDE, BEAM_DEEP = 0.20, 0.17
STRIPE = 37.0        # drawing units
CEILING_FRONT = 3.4


def wall():
    """Broad stripes, a breath apart in tone, round the window's hole."""
    s = Shape("wall")
    papers = [hue(c, second=d, mottle=0.04, grain=22, bump=0.05, worn=0, vary=0, rough=0.95) for c, d in (("#eddfc0", "#ead9b6"), ("#e5d5b2", "#e2cfa8"))]
    left, right, top, foot = OPENING
    high, low = up(CEILING_ROW - 8), up(RAIL_ROW + 4)
    n = round(2 * SIDE / UNIT / STRIPE)
    start = across(left) - round((across(left) + SIDE) / (STRIPE * UNIT)) * STRIPE * UNIT
    cut = [across(left), across(right)]
    for i in range(n + 1):
        a, b = start + i * STRIPE * UNIT, start + (i + 1) * STRIPE * UNIT
        s.use(papers[i % 2])
        edges = [a, *[c for c in cut if a + 1e-6 < c < b - 1e-6], b]
        for x0, x1 in zip(edges, edges[1:]):
            inside = cut[0] - 1e-6 <= x0 and x1 <= cut[1] + 1e-6
            for z0, z1 in ((up(top), high), (low, up(foot))) if inside else ((low, high),):
                s.box(((x0 + x1) / 2, WALL + THICK / 2, (z0 + z1) / 2), (x1 - x0, THICK, z1 - z0), 0.0004)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    sprigs(papers)


def sprigs(papers):
    """A small diamond on every other stripe, hardly darker than the paper."""
    s = Shape("sprigs").use(hue("#d8c193", mottle=0.03, bump=0, worn=0, vary=0, rough=0.95))
    left, right, top, foot = OPENING
    k = 0
    for i in range(-40, 41):
        u = left + (2 * i + 0.5) * STRIPE
        k += 1
        for row in np.arange(118 + 32 * (k % 2), RAIL_ROW - 14, 64):
            if left - 24 < u < right + 24 and top - 24 < row < foot + 24 or abs(across(u)) > SIDE:
                continue
            x, z, w, h = across(u), up(row), 3.4 * UNIT, 5.6 * UNIT
            s.add([(x, WALL - 0.002, z - h), (x + w, WALL - 0.002, z), (x, WALL - 0.002, z + h), (x - w, WALL - 0.002, z)], [(0, 1, 2, 3)])
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def along_the_wall(s, profile, side=SIDE):
    """A molding: its profile of (out from the wall, height) in drawing units
    run from one side to the other."""
    row = lambda x: [(x, WALL - out * UNIT, z) for out, z in profile]
    return s.sheet([row(-side), row(side)][::-1], smooth=False)


def molding(name, material, row, profile, index=THING):
    s = Shape(name).use(material)
    along_the_wall(s, [(out, up(row - z)) for out, z in profile])
    kit.stand(s.mesh(), (0, 0, 0), index=index)


def wainscot():
    """Raised panels of oak between a skirting and a rail."""
    s = Shape("wainscot", 3)
    foot = 460.0
    s.use(P.oak(1)).box((0, WALL + 0.02, up((RAIL_ROW + foot) / 2)), (2 * SIDE, 0.05, (foot - RAIL_ROW) * UNIT), 0.002)
    wide, gap = 118.0, 14.0
    for i in range(-10, 11):
        u = 800 + i * (wide + gap)
        x, z = across(u), up(394)
        s.use(P.oak(i % 3))
        s.box((x, WALL - 0.010, z), (wide * UNIT, 0.022, 70 * UNIT), 0.008)
        s.box((x, WALL - 0.024, z), ((wide - 18) * UNIT, 0.022, 52 * UNIT), 0.014)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    molding("rail", P.oak(2), RAIL_ROW, [(0, -13), (4, -12), (6, -6), (12, -4), (14, 0), (14, 4), (0, 5)])
    molding("skirting", P.oak(0), foot, [(9, -1), (9, 16), (6, 20), (5, 24), (0, 25)])


def crown():
    molding("crown", P.white(), CEILING_ROW, [(0, -26), (4, -25), (5, -20), (9, -17), (13, -11), (21, -5), (24, -3), (25, 2), (25, 6)])


def ceiling():
    """White boards across the room on oak beams that run toward us."""
    s = Shape("ceiling", 5)
    wide, y, i = 0.235, WALL + 0.1, 0
    while y > CEILING_FRONT:
        s.use(P.white()).box((0, y - wide / 2, CEILING + 0.02 + 0.002 * (i % 2)), (2 * SIDE, wide - 0.010, 0.04), 0.008)
        y -= wide
        i += 1
    s.use(P.plain("#b9a586")).box((0, (WALL + CEILING_FRONT) / 2, CEILING + 0.06), (2 * SIDE, WALL - CEILING_FRONT + 0.2, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-boards"  # seen at a slant, as the floor is
    for k, x in enumerate(BEAMS):
        b = Shape(f"beam{k}", k).use(P.oak_along(k))
        long = WALL - 0.02 - CEILING_FRONT
        b.box((x, CEILING_FRONT + long / 2, CEILING - BEAM_DEEP / 2 + 0.01), (BEAM_WIDE, long, BEAM_DEEP), 0.018)
        kit.stand(b.mesh(), (0, 0, 0), index=THING).name = f"ceiling-beam{k}"


def planks():
    """Floor boards that run toward us, their ends apart from row to row. No
    pen on them: at this slant it takes the floor's own fall for a crease and
    inks all of it from the wall to half way. Their gaps are lines enough."""
    r = np.random.default_rng(8)
    wide, long = 0.24, 2.3
    tones = [hue(c, second=d, wood="y", worn=0.16, vary=0, mottle=0.12, bump=0.25, rough=0.62) for c, d in (("#c79a6c", "#a87b55"), ("#c0915f", "#a0714b"), ("#cea376", "#b0835a"), ("#ba8a5c", "#996c48"))]
    s = Shape("floor", 8)
    s.use(hue("#5b3824", worn=0, vary=0)).box((0, (WALL + NEAR) / 2, -0.03), (2 * SIDE, WALL - NEAR + 0.4, 0.02), 0.001)
    for i in range(round(2 * SIDE / wide)):
        x = -SIDE + (i + 0.5) * wide
        y = NEAR - r.uniform(0, long)
        while y < WALL:
            y1 = min(y + long, WALL + 0.05)
            if y1 > NEAR:
                s.use(tones[int(r.integers(4))]).box((x, (y + y1) / 2, -0.01 + r.uniform(-0.001, 0.001)), (wide - 0.006, y1 - y - 0.006, 0.02), 0.005)
            y = y1
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def build():
    wall()
    wainscot()
    crown()
    ceiling()
    planks()
