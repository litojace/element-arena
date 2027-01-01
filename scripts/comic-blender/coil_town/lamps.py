"""The town's iron street lamps: blue bulbs in the west, gold in the east."""
import trailkit  # noqa: F401
import kit
from coil_hours import EAST_LIGHT, WEST_LIGHT
from coilworks.props import street_lamp
from halos import Halo
from kinds import THING
from lantern_yard.lamps import glow

TALL, OUT = 1.07, 0.12       # the kit's, at size 1; how far its bulb hangs out
POST = 0.08                  # how far the other way its post stands
GLOW = Halo(("#8fc0ff", "#ffc26a"), 3.2, 0.6, moon=None)     # round them in the air: for a place's HALOS
BULBS = {"west": ("#8ab6ff", WEST_LIGHT), "east": ("#ffbf7c", EAST_LIGHT)}


def stand(camera, unit, row, tall, side, power, toward=1):
    """`unit`: where its post stands; `toward`: 1 when its arm reaches right."""
    away = camera.away_at(row)
    k = tall * away / camera.focal / TALL
    x, y = camera.spot(unit, away)
    x += toward * POST * k
    bulb, light = BULBS[side]
    kit.stand(street_lamp(bulb if side in power else None, round(unit)), (x, y, 0), k, index=THING, mirror=toward < 0)
    if side in power:
        glow((x + toward * OUT * k, y - 0.16 * k, 0.80 * k), 45 * k * k, light, 0.07 * k)
