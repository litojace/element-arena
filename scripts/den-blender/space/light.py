"""The bridge's light: a clean one from the upper left, as soft as a panel,
and a glow where something shines: the strips overhead, the pad's ring, the
lamp over the sprouts."""
import comickit  # noqa: F401
import bpy
import model
from lamps import light
from lights import wide
from pictures import places
from room import UNIT, WALL, across, up

_PLACES = places("space")


def _before(u, row, out):
    """The world's place `out` units before (u, row) on the wall."""
    return across(u), WALL - out * UNIT, up(row)


def lamps_on():
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    wide("room", (0.50, 0.72, -0.48), 2.55, "#fff5e6", 0.50, blocks=overhead)
    wide("bounce", (0.10, 0.55, 0.80), 1.60, "#e3e6f2", 1.2, blocks=[o for o in bpy.data.objects if o not in overhead], only=overhead)
    model.sky("#dde2f2", 0.74)
    sprout = _PLACES["sprout"]
    light(_before(sprout["x"], sprout["y"] - 22, 46), 2.0, "#ffd98c", 0.08)
    light(_before(-120, 200, 50), 4.0, "#ffc4f0", 0.10)
