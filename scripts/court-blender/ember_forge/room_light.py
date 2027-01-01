"""The bright kitchen behind us. The sun is over the back wall, so what faces
us would stand dull: a soft light comes level from our side. The marble,
which lies flat, gets none of it and keeps the colors fights are seen on."""
import bpy
import courtkit  # noqa: F401
import model

STRENGTH, COLOUR = 1.0, "#fff0e0"


def shine():
    model.sun((0.25, 1.0, -0.03), STRENGTH, COLOUR, 0.5)
    light = bpy.context.scene.objects[-1]
    light.name = light.data.name = "room"
    light.data.use_shadow = False
