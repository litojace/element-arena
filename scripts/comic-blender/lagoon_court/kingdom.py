"""Opens the kit Crabalot's sandcastle kingdom is built with (scripts/
court-blender/raid_lagoon), so that the story's court is the one players fight
in, and puts a place of ours in its numbers: its walls and towers take px."""
import os
import sys

import trailkit  # noqa: F401

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "court-blender"))
import bpy  # noqa: E402
import numpy as np  # noqa: E402

import courtkit  # noqa: E402,F401
from game_view import DOWN, UNIT, UP  # noqa: E402


def px(x, y):
    """A spot on our ground, as its plans write it."""
    return x * UNIT, -y * DOWN


def high(z):
    return z * UP


EVENING = np.array([1.26, 1.06, 0.80, 1.0], np.float32)  # what the low sun makes of his sand


def at_sundown(*names):
    """Warms the molded sand of these names (or that begin so). It is colored
    for noon, and turns mauve where it has the evening sky's light alone."""
    for o in bpy.context.scene.objects:
        tint = o.data.color_attributes.get("tint") if o.type == "MESH" and o.name.startswith(names) else None
        if tint:
            held = np.empty(len(tint.data) * 4, np.float32)
            tint.data.foreach_get("color", held)
            tint.data.foreach_set("color", (held.reshape(-1, 4) * EVENING).ravel())
