"""The evening with Snoozaku's Cloud Deck afloat over the town: the Nest the
story climbs to (heights_nest), far off, cloud drawn up under its rock
(heights-dusk)."""
import trailkit  # noqa: F401
import cloud_floor
import kit
from cloud_floor import heap
from heights_hours import EVENING
from heights_nest import afar
from heights_nest.deck import RX
from kinds import CLOUDSEA

from .over_the_clouds import over

MOON = (1494, 212, 46)
DECK = (2036, 352, 470)  # its middle, its deck's row, how wide
AWAY = 60.0


def build(camera, look_only=False):
    unit, row, wide = DECK
    k = wide * AWAY / camera.focal / (2 * RX)
    x, y = camera.spot(unit, AWAY)
    z = camera.eye + (camera.horizon - row) * AWAY / camera.focal
    afar.stand((x, y, z), k, lit=True)
    for i, (dx, down, size) in enumerate(((-1.95, 1.72, 0.70), (-1.1, 1.80, 0.56), (1.75, 1.74, 0.78), (0.75, 1.86, 0.52), (2.6, 1.80, 0.45))):
        if cloud_floor.OF_FOG:
            break  # fog clings to no rock: the Nest floats clear
        kit.stand(heap(760 + i, 0.25), (x + dx * k, y - 0.6 * k, z - down * k), size * k, index=CLOUDSEA)
    return over(camera, EVENING, MOON)
