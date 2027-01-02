"""Crabalot's sandcastle kingdom in the story: the kit his court is built with
(scripts/trail-blender/sandcastle.py), in the evening."""
import trailkit  # noqa: F401
from sandcastle import high, px  # noqa: F401

import bpy
import numpy as np

# What the evening makes of his sand, colored for noon: where the low sun
# reaches it, and in the shade, where the sky alone would turn it mauve.
SUNLIT = np.array([1.18, 1.15, 0.84, 1.0], np.float32)
SHADED = np.array([1.62, 1.42, 0.90, 1.0], np.float32)


def at_sundown(name, light=SUNLIT):
    """Warms the molded sand whose name begins so."""
    for o in bpy.context.scene.objects:
        tint = o.data.color_attributes.get("tint") if o.type == "MESH" and o.name.startswith(name) else None
        if tint:
            held = np.empty(len(tint.data) * 4, np.float32)
            tint.data.foreach_get("color", held)
            tint.data.foreach_set("color", (held.reshape(-1, 4) * light).ravel())
