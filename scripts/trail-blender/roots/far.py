"""The Vale from chapter 1, by night: its mesas, the Coliseum with its gate
alight, the moon, and the Keepers' bands over it all."""
import math

import kit
import lamps
import model
from camera import FAR, UNIT
from kinds import GLASS, THING
from kit import Shape, hue
from vale import far as vale
from vale.coliseum import GATE, coliseum

from . import aurora
from . import palette as P

BOTTOM = 420
# The Coliseum: across, how far off, how big: in front of the mesas, where
# the hill over the hall never hides it.
AT, SIZE = (8.5, 3.0), 0.50


def moon():
    """Full, low in the west, its seas soft."""
    s = Shape("moon")
    s.use(hue("#f6f3ff", second="#c9cdf0", glow=1.0, grain=3, mottle=0.10, worn=0, bump=0, vary=0)).ball((0, 0, 0), 0.30, (1, 0.2, 1), 4)
    y = 57.0
    kit.stand(s.mesh(), (7.72, y, (FAR.row(y) - 78) / UNIT / FAR.cos), index=GLASS)


def build(layout):
    width = layout["farWidth"] / UNIT
    height = vale.land(width)
    vale.furnish(height, width)
    x, y = AT
    kit.stand(coliseum(), (x, y, height(x, y) + 0.02), SIZE, index=THING)
    # its open gate is alight
    gate = (x + 2.0 * SIZE * math.cos(GATE), y + 2.0 * SIZE * math.sin(GATE))
    lamps.light((gate[0] + 0.12, gate[1] - 0.25, height(*gate) + 0.25), 3.0, P.AMBER, 0.05)
    lamps.light((x, y, height(x, y) + 0.5), 5.0, P.AMBER, 0.1)
    moon()
    aurora.bands(not layout["before"])
    model.sun(way=(0.74, 0.16, -0.66), energy=1.45, colour=P.MOON, angle=0.06)
    model.sky("#7384d8", 0.42)
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
