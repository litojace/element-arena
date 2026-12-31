"""Where everything stands in the story's world: the one table that the land,
the buildings, the paint and the screen's pins all read.

Ground units: x to the right, y away from us, z up. The camera looks north
from the south, so a smaller y is nearer the foot of the picture.
"""
from dataclasses import dataclass

# The part of the ground the stops stand in; the picture bleeds past it.
CORE_W, CORE_H = 20.0, 16.0


@dataclass(frozen=True)
class Region:
    order: int          # the chapter's place in the story's order
    name: str           # the trail's folder in story/world/trail/paint
    center: tuple       # the middle of its land
    stop: tuple         # where its pin's tip stands, on the road
    reach: float = 1.0  # > 1 takes more land from its neighbours


REGIONS = (
    Region(1, "vale", (-7.4, -4.4), (-5.8, -5.6), 1.08),
    Region(2, "shallows", (-9.0, 2.2), (-7.1, 1.7), 1.12),
    Region(3, "gardens", (-5.4, 8.2), (-3.6, 6.0), 1.0),
    Region(4, "heights", (1.7, 9.4), (2.2, 5.65), 1.08),
    Region(5, "promenade", (7.2, 8.4), (6.4, 6.2), 1.02),
    Region(6, "peaks", (9.4, 1.8), (7.35, 0.25), 1.0),
    Region(7, "coilworks", (8.2, -5.0), (6.4, -5.9), 1.0),
    Region(8, "hidden", (3.8, -9.4), (3.1, -8.5), 0.86),
)
CENTRE = (0.0, -1.8)       # the meadow that belongs to no chapter
SPIRE = (0.0, -1.9)        # the tower's middle
SPIRE_SCALE = 0.51
PLAZA = (-1.9, -8.6)       # the town where the road starts
PLAZA_R = 1.12             # its paving
STAGE = (0.1, -8.75)       # the Plaza's stage
TRACK = (-3.85, -9.45, 0.85, 0.55)   # its running track: middle, half sizes
PITCH = (-2.3, -10.7, 1.35, 0.8)   # its ball pitch: middle, size
OLD_FLOOR = (4.1, -9.9)    # what the eighth land's mist hides
VOLCANO = (9.9, 2.9)
DOZY_TOP = 1.5             # how high the Dozy Heights' plateau stands

STAIR = 2.2                # the stair up to it from the road: its x

# The road, from the Plaza through the stops in the story's order.
ROAD = (
    (-1.9, -8.6), (-3.3, -7.8), (-4.6, -6.6), (-5.8, -5.6), (-6.2, -3.8), (-5.7, -2.0),
    (-6.0, -0.4), (-7.1, 1.7), (-6.9, 3.6), (-5.5, 5.1), (-3.6, 6.0), (-2.0, 5.8),
    (-0.4, 5.5), (1.2, 5.6), (3.0, 5.7), (4.7, 5.8), (6.4, 6.2), (7.3, 5.0), (6.8, 3.2),
    (7.2, 1.3), (7.2, -0.8), (6.1, -2.7), (5.8, -4.4), (6.4, -5.9), (5.6, -7.4), (4.4, -8.1), (3.1, -8.5),
)
# From the Plaza to the Spire's gate.
SPUR = ((-1.9, -8.6), (-1.5, -7.0), (-0.3, -5.8), (0.0, -3.9))
# From the Spire's pool down to the lagoon: always downhill.
POOL = (-2.5, -1.1)
RIVER = ((-2.5, -1.1), (-3.2, -0.1), (-4.2, 0.5), (-5.0, -0.1), (-5.9, -0.7), (-6.9, -0.7), (-7.9, 0.1), (-8.8, 0.9))
