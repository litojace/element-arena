"""At the idol's own foot in the evening, on the sand Crabalot banked up there:
broken columns to both sides, the idol on its steps in the middle
(shallows-throne)."""
from types import SimpleNamespace

import numpy as np

from causeway import FAR, NEAR, Causeway, build_causeway
from lagoon_court import kingdom
from raid_lagoon import molded
from shallows_sky.views import PANEL
from standing import pebbles

DEEP = 0.62  # how far down it goes

THRONE = Causeway(
    idol=(1929, 675, 822),
    columns=((590, 664, 510, 5), (888, 627, 152, 2), (1113, 592, 215, 4), (1265, 567, 122, 3),
             (2521, 563, 78, 2), (2671, 597, 290, 5), (2882, 635, 245, 3), (3200, 674, 430, 4)))


def sandbank(place):
    """A broad bank patted flat, as wide as the causeway it lies on was laid."""
    (x0, x1), = place.spans()
    a, b = (kingdom.px(x, (NEAR + FAR) / 2) for x in (x0, x1))
    bank = molded.bank("idol-sand", a, b, (FAR - NEAR) * 100 + 10, kingdom.high(DEEP), 23, bricked=True)
    bank.location.z = -DEEP
    kingdom.at_sundown("idol-sand")
    r = np.random.default_rng(8)
    spots = [(float(r.uniform(0, 3600)), float(r.uniform(NEAR + 0.3, FAR - 0.3))) for _ in range(70)]
    pebbles(SimpleNamespace(at=lambda unit, away: (*PANEL.spot(unit, away), 0.0)), spots, colour="#a89a8c", light="#d9cbb4")


def build(camera, look_only=False):
    return build_causeway(camera, THRONE, sandbank)
