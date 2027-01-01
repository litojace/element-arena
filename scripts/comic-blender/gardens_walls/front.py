"""What both walls share: the street right at them, posts and beams, the eaves
over us, paper lanterns under them. Places are the picture's
(paint/gardens-walls.ts)."""
import trailkit  # noqa: F401
import kit
from gardens import palette as P
from gardens.masonry import wood
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue

from cobbles import street
from gardens_moon import moonlight

from .views import PANEL

FOOT = 716
AWAY = PANEL.away_at(FOOT)
UNIT = AWAY / PANEL.focal
EDGE = 1900 * UNIT  # how far to each side the wall goes
to = lambda unit: (unit - 1800) * UNIT
up = lambda row: (FOOT - row) * UNIT


def paving():
    tones = P.COBBLES
    street("street-near", tones, ("#4c5a58", "#6a7d64"), lambda x, y: abs(x) < y * 0.63 + 0.3, (-6.5, 6.5, 4.6, 9.4), index=PAVING)
    street("street-far", tones, ("#4c5a58", "#6a7d64"), lambda x, y: abs(x) < y * 0.63 + 0.3, (-8.5, 8.5, 9.4, AWAY + 0.1), index=LITTLE)


def plaster(s, colour=P.WALL, light=P.WALL_LIT, spans=((-EDGE, EDGE),), low=0.0, high=3.4):
    s.use(hue(colour, second=light, mottle=0.10, grain=5, bump=0.25, worn=0, vary=0))
    for a, b in spans:
        s.box(((a + b) / 2, AWAY + 0.10, (low + high) / 2), (b - a, 0.20, high - low), 0.002)


def post(s, unit, wide):
    s.use(wood(0)).box((to(unit), AWAY - 0.01, 1.68), (wide * UNIT, 0.14, 3.40), 0.012)


def beam(s, row, high):
    s.use(wood(1)).box((0, AWAY - 0.03, up(row + high / 2)), (2 * EDGE, 0.17, high * UNIT), 0.012)


def eaves(s, reach=0.55):
    """Their underside, close over the top beam: rafters under boards."""
    z = up(6)
    s.use(wood(0)).box((0, AWAY - reach / 2, z + 0.09), (2 * EDGE, reach, 0.04), 0.004)
    for i in range(-20, 21):
        s.use(wood(1)).box((i * 0.40, AWAY - reach / 2, z + 0.035), (0.075, reach, 0.075), 0.008)


def paper(s, unit, row, r, colour, bare=False):
    """A round paper lantern under the eaves, unlit, its top on `row`; bare:
    its ribs only, not papered yet."""
    x, y, z = to(unit), AWAY - 0.34, up(row)
    r *= UNIT
    ribs = 11
    shape = [(max(0.42, (1 - (2 * u - 1) ** 2) ** 0.5) * r, -0.10 * r - 2.0 * r * u) for u in (i / (ribs * 2) for i in range(ribs * 2 + 1))]
    if not bare:
        s.use(hue(colour, second="#c9c0e6", rough=0.65, mottle=0.10, worn=0, vary=0)).lathe([(q * (1 - 0.035 * (i % 2)), h) for i, (q, h) in enumerate(shape)], 26, (x, y, z))
    s.use(hue("#c8a878", worn=0.2, vary=0) if bare else hue("#5b4a80", worn=0, vary=0))
    for q, h in shape[::2]:
        s.lathe([(q * 1.004, h - 0.0035), (q * 1.004 + 0.004, h), (q * 1.004, h + 0.0035)], 26, (x, y, z), close=False)
    s.use(hue("#2b2140", worn=0.2, vary=0))
    for h in (-0.06 * r, -2.16 * r):
        s.lathe([(0.0, h - 0.10 * r), (0.46 * r, h - 0.10 * r), (0.46 * r, h + 0.10 * r), (0.0, h + 0.10 * r)], 18, (x, y, z))
    s.tube([(x, y, z), (x, y, z + 0.30)], 0.008, 5)
    if not bare:
        s.tube([(x, y, z - 2.2 * r), (x, y, z - 2.7 * r)], 0.007, 5)


def finish(s):
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    moonlight(way=(0.38, 0.50, -0.78), strong=1.35, sky_strong=0.56)
