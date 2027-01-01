"""Lumiwick's Sky Terrace: a campsite on a volcano's rim. People fight on the
worn tops of basalt columns; his tent, kettle and log benches round it, the
crater behind, the columns going down into the clouds in front."""
import courtkit  # noqa: F401
from light import Light

from . import camp, columns, crater, lumber
from .ground import lie  # noqa: F401

LIGHT = Light(sun=1.9, sun_colour="#ffe0c4", soft=0.10, sky=0.75, sky_colour="#b9bfe6", front=0.80, front_colour="#f2dcd2")
# The ground under the clouds is drawn that much lower than its spot.
BEHIND = 560


def stand_round(layout, part):
    columns.stand()
    crater.build()
    lumber.build()
    camp.build()


def cover(layout):
    """Nothing on this floor is solid."""
    return []
