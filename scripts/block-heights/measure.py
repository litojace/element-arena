"""How high each block of a court stands, in the game's px of drawn height.

  python measure.py <layout.json> <heights.json>

Builds the court's cover from its models (scripts/court-blender) and reads the
highest point of each piece. measure.mts calls it for every modeled court.
"""
import importlib
import json
import os
import sys

MODELS = os.path.join(os.path.dirname(__file__), "..", "court-blender")
sys.path.insert(0, os.path.abspath(MODELS))

import courtkit  # noqa: E402,F401
import bpy  # noqa: E402
import kit  # noqa: E402
import numpy as np  # noqa: E402
from game_view import UP  # noqa: E402


def top(piece):
    """The highest point of a piece and all that hangs on it, in px."""
    seen = bpy.context.evaluated_depsgraph_get()
    tops = []
    for o in [piece, *piece.children_recursive]:
        if o.type != "MESH":
            continue
        mesh = o.evaluated_get(seen).to_mesh()
        co = np.empty(len(mesh.vertices) * 3)
        mesh.vertices.foreach_get("co", co)
        world = np.array(o.matrix_world)
        tops.append((co.reshape(-1, 3) @ world[2, :3]).max() + world[2, 3])
    return round(float(max(tops)) * UP)


def main():
    source, target = sys.argv[1:3]
    with open(source) as f:
        layout = json.load(f)
    kit.start()
    court = importlib.import_module(layout["folder"] + ".court")
    with open(target, "w") as f:
        json.dump([top(piece) for piece in court.cover(layout)], f)


main()
