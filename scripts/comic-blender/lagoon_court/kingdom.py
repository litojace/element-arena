"""Crabalot's sandcastle kingdom in the story: the kit his court is built with
(scripts/trail-blender/sandcastle.py), in the evening."""
import trailkit  # noqa: F401
from sandcastle import high, px  # noqa: F401

import bpy
import numpy as np

EVENING = np.array([1.18, 1.15, 0.84, 1.0], np.float32)  # what the low sun makes of his sand


def at_sundown(*names):
    """Warms the molded sand of these names (or that begin so). It is colored
    for noon, and turns mauve where it has the evening sky's light alone."""
    for o in bpy.context.scene.objects:
        tint = o.data.color_attributes.get("tint") if o.type == "MESH" and o.name.startswith(names) else None
        if tint:
            held = np.empty(len(tint.data) * 4, np.float32)
            tint.data.foreach_get("color", held)
            tint.data.foreach_set("color", (held.reshape(-1, 4) * EVENING).ravel())
