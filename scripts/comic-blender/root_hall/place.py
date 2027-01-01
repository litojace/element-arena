"""The whole hall, now or a hundred years ago, by the one light on its floor."""
import trailkit  # noqa: F401
import lamps
from roots import palette as P
from roots_deep import cave, wood
from roots_deep.light import one_light
from roots_deep.views import LAMP

from . import arches, garden, long_root, spire

# Stones and amber in the wall (roots-hall.ts SEAMS): how high, from, to, how many.
STONES = ((0.70, 0.13, 0.30, 11), (0.42, 0.24, 0.50, 13), (0.62, 0.45, 0.74, 14), (0.72, 0.68, 0.95, 13), (0.40, 0.86, 0.97, 7))
AMBER = ((0.50, 0.27, 0.33, 5), (0.36, 0.69, 0.755, 6))
# Far back, down the wall from the roof to the floor: from, to, how thick, how bowed.
FALLS = ((0.050, 0.062, 46, 26), (0.272, 0.279, 24, -30), (0.430, 0.418, 28, -14), (0.583, 0.590, 24, 12), (0.718, 0.706, 50, -34), (0.706, 0.722, 26, 36), (0.868, 0.876, 58, 22),
         (0.405, 0.381, 46, 16), (0.607, 0.621, 50, -18))
PILLARS = ((65, 828, 34, 604), (3294, 850, -30, 602), (3546, 806, 26, 603))     # the last: each one's own grain and toes

# Round the light everyone comes to: or the floor there is dimmer than the drawn hall's.
ROUND_THE_LIGHT = cave.Trodden(-0.45, 10.6, 1.7, 2.3, 0.28)


def night_in_the_arches():
    """The night's blue, deep in them."""
    for unit, *_ in arches.ARCHES:
        x, y, _ = cave.on_wall(unit, 500, -0.62)
        lamps.light((x, y, 1.0), 5, P.NIGHT_LOW, 0.2)


def build(throws=False, now=True):
    cave.wall((long_root.MOUTH, *arches.HOLES))
    cave.floor(most=ROUND_THE_LIGHT)
    cave.seams(STONES, AMBER, holes=(long_root.MOUTH, *arches.HOLES))
    arches.stand()
    for i, (x0, x1, thick, bow) in enumerate(FALLS):
        wood.fall(x0, x1, thick, bow, 401 + i)
    spire.stand()
    long_root.stand()
    garden.stand(now)
    for pillar in PILLARS:
        wood.pillar(*pillar)
    wood.from_the_roof(711)
    night_in_the_arches()
    spire.clear_of(*LAMP)
    one_light(*LAMP, 11.5, throws)
