"""For the block-out: an even light from the upper left. The lamps' own light
comes with the finished room."""
import comickit  # noqa: F401
import bpy
import model
from lights import wide


def even():
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    wide("room", (0.50, 0.72, -0.48), 2.55, "#fbf8f2", 0.50, blocks=overhead)
    wide("bounce", (0.10, 0.55, 0.80), 1.9, "#e2ecf6", 1.2, blocks=[o for o in bpy.data.objects if o not in overhead], only=overhead)
    model.sky("#eef1f6", 0.80)
