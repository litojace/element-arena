"""A hinged door as thick as it is, swung open before the film's camera: where the
four corners of its free edge land, and how wide that edge is seen.

    python measure_doors.py scenes/ep3-doors.json scenes/ep3-doors-measured.json

tests/unit/series-ep3-doors.test.ts holds the film's own doors to the answer.
"""

import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

from eye import FRAME, Eye, world
from room import open_room


def leaf(door: dict, thick: float, gap: float):
    """Its origin is the hinge's foot; it lies to the left of it, in its wall."""
    wide, tall = door["wide"] - gap, door["tall"]
    # The free edge's corners, the outer side first: top, top, foot, foot.
    edge = [Vector((-wide, y, z)) for y, z in ((0, tall), (thick, tall), (thick, 0), (0, 0))]
    hung = [Vector((0, at.y, at.z)) for at in edge]
    mesh = bpy.data.meshes.new(door["which"])
    sides = [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]
    mesh.from_pydata(edge + hung, [], [(0, 1, 2, 3), (7, 6, 5, 4), *sides])
    it = bpy.data.objects.new(door["which"], mesh)
    bpy.context.scene.collection.objects.link(it)
    return it


def measure(scene: dict, door: dict, opened: float) -> dict:
    open_room(1)
    eye, focal = scene["eye"], FRAME[0] * (scene["eye"]["toward"] - door["wall"]) / door["sees"]
    zoom = focal / eye["toward"]
    seer = Eye(
        {"x": 0, "y": 0, "foot": eye["up"], "far": eye["toward"]},
        {"x": 0, "y": (FRAME[1] / 2 - eye["horizon"]) / zoom, "zoom": zoom},
    )
    it = leaf(door, scene["thick"], scene["gap"])
    hinge = world([door["hinge"] - door["x"], door["wall"] + scene["beforeWall"], 0])
    turn = math.radians(scene["wideOpen"] * opened)
    it.matrix_world = Matrix.Translation(hinge) @ Matrix.Rotation(turn, 4, "Z")
    bpy.context.view_layer.update()
    end = [seer.pixel(it.matrix_world @ v.co) for v in it.data.vertices[:4]]
    return {
        **{"which": door["which"], "open": opened, "x": door["x"], "wide": door["sees"]},
        "degrees": round(scene["wideOpen"] * opened, 1),
        "edgeWide": round(abs(end[2][0] - end[3][0]), 1),
        "end": [[round(n, 2) for n in at] for at in end],
    }


if __name__ == "__main__":
    asked, answer = (Path(name) for name in sys.argv[1:3])
    scene = json.loads(asked.read_text())
    found = [measure(scene, door, opened) for door in scene["doors"] for opened in scene["opens"]]
    answer.write_text(json.dumps({"thick": scene["thick"], "doors": found}, indent=2) + "\n")
    for it in found:
        print(f"{it['which']} {it['degrees']} degrees: its edge is {it['edgeWide']} px wide")
