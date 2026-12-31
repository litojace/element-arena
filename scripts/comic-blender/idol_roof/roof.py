"""The roof of the keep on the idol's head, by night: slabs, and the
battlements round them, one tooth broken off (`idolTop` in
backdrops/shallows-ground.ts). The moon comes in through the gaps."""
import trailkit  # noqa: F401
import kit
from kinds import PAVING, THING
from kit import hue
from shallows.stonework import ruin

from paved import courses, lengths
from shallows_moon import moonlight

from .views import PANEL

HALF, BACK, NEAR = 2.925, PANEL.away_at(684), 4.3
SILL, TOOTH, THICK = 0.206, 0.4875, 0.46
FAR_TEETH = ((-2.925, -2.015), (-1.213, -0.368), (0.433, 1.278))
BROKEN = (2.058, 2.925)
SIDE_TEETH = ((9.0, BACK), (6.28, 7.66))  # how far off, from and to
FALLEN = (2487, 706)


def slabs():
    s = kit.Shape("keep-roof", 5)
    courses(s, -HALF - 0.1, HALF + 0.1, NEAR, BACK + 0.05, 8, 0.80, (ruin(0), ruin(1)), gap=0.018, uneven=0.005)
    s.use(hue("#3d3f4c", worn=0, vary=0)).box((0, (NEAR + BACK) / 2, -0.055), (2 * HALF, BACK - NEAR, 0.02), 0.002)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def across(s, stones, x0, x1, z0, z1, long=0.62):
    """Blocks of the far parapet, from x0 to x1."""
    for a, b in lengths(s.rnd, x0, x1, long, (0.85, 1.15), whole=True):
        s.use(s.rnd.choice(stones)).box(((a + b) / 2, BACK + THICK / 2 + s.rnd.uniform(-0.006, 0.006), (z0 + z1) / 2), (b - a - 0.010, THICK, z1 - z0 - 0.006), 0.014)


def along(s, stones, side, y0, y1, z0, z1, long=0.85):
    """Blocks of a side one, from y0 away to y1."""
    for a, b in lengths(s.rnd, y0, y1, long, (0.85, 1.15), whole=True):
        s.use(s.rnd.choice(stones)).box((side * (HALF + 0.12 + s.rnd.uniform(-0.005, 0.005)), (a + b) / 2, (z0 + z1) / 2), (0.24, b - a - 0.012, z1 - z0 - 0.006), 0.014)


def parapets():
    s, stones = kit.Shape("keep-parapets", 9), (ruin(0), ruin(1))
    across(s, stones, -HALF - 0.24, HALF + 0.24, -0.05, SILL)
    for a, b in FAR_TEETH:
        across(s, stones, a, b, SILL, TOOTH, 0.48)
    a, b = BROKEN
    for i, up in enumerate((0.03, 0.05, 0.10, 0.12, 0.19, 0.24)):  # lowest at its free end
        wide = (b - a) / 6
        s.use(stones[i % 2]).box((a + wide * (i + 0.5), BACK + THICK / 2, SILL + up / 2), (wide + 0.02, THICK - s.rnd.uniform(0, 0.10), up), 0.016, (s.rnd.uniform(-0.06, 0.06), s.rnd.uniform(-0.16, -0.04), 0))
    for side in (-1, 1):
        along(s, stones, side, NEAR, BACK, -0.05, SILL)
        for y0, y1 in SIDE_TEETH:
            along(s, stones, side, y0, y1, SILL, TOOTH, 0.72)
    away = PANEL.away_at(FALLEN[1])  # what broke off lies where it fell
    x, y = PANEL.spot(FALLEN[0], away)
    s.use(stones[0]).box((x, y + 0.20, 0.095), (0.44, 0.40, 0.21), 0.020, (0.04, 0.05, 0.22))
    s.use(stones[1]).box((x - 0.36, y + 0.10, 0.035), (0.14, 0.11, 0.08), 0.012, (0.1, 0.0, 0.7))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    slabs()
    parapets()
    moonlight(fall=0.15, strong=7.5)
    return camera
