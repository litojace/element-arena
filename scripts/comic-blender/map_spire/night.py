"""The Spire asleep on the night map: moonlight alone, its windows dark."""
import trailkit  # noqa: F401
import bpy
from spire_view.tower import dimmed, stand_tower
from vale_night.light import moonrise

ASLEEP = 0.06  # how much of its own light is left
# A map is read at a glance: its moon is nearer than the Vale's.
CLEARER = 1.7


def build(camera, look_only=False, shining=ASLEEP):
    dimmed(stand_tower((0, 0, 0), 1.0), shining)
    moonrise()
    for o in bpy.context.scene.objects:
        if o.type == "LIGHT" and o.data.type == "SUN":
            o.data.energy *= CLEARER
    return camera
