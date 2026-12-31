"""A solid with others cut out of it, by Blender itself."""

import bpy
import numpy as np


def _welded(points: np.ndarray, faces: list) -> tuple[np.ndarray, list]:
    """Each place once, and no face without a surface: a lathe's ends are many
    points in one place, and Blender cuts only what is closed."""
    kept, whose = np.unique(points.round(6), axis=0, return_inverse=True)
    whose = whose.reshape(-1)
    merged = (list(dict.fromkeys(int(whose[p]) for p in face)) for face in faces)
    return kept, [face for face in merged if len(face) > 2]


def _solid(name: str, points: np.ndarray, faces: list, material: int):
    mesh = bpy.data.meshes.new(name)
    kept, whole = _welded(points, faces)
    mesh.from_pydata(kept.tolist(), [], whole)
    for slot in ("outside", "cut"):
        mesh.materials.append(bpy.data.materials.new(slot))
    for face in mesh.polygons:
        face.material_index = material
    it = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(it)
    return it


def cut(name: str, whole: dict, by: list[dict]) -> list[dict]:
    """What is left of `whole`: its own outside, and the faces of the cuts."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    it = _solid(name, np.array(whole["points"]), whole["faces"], 0)
    for number, tool in enumerate(by):
        cutter = _solid(f"cut {number}", np.array(tool["points"]), tool["faces"], 1)
        change = it.modifiers.new(cutter.name, "BOOLEAN")
        change.operation, change.solver = "DIFFERENCE", "EXACT"
        change.material_mode, change.object = "INDEX", cutter
    left = it.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    points = [list(v.co) for v in left.vertices]
    sides = [
        [list(face.vertices) for face in left.polygons if face.material_index == side]
        for side in (0, 1)
    ]
    if not all(sides):
        counted = ", ".join(str(len(side)) for side in sides)
        raise ValueError(f"{name}: nothing was cut (faces outside, cut: {counted})")
    return [
        {"name": part, "points": points, "faces": side}
        for part, side in zip(("outside", "cut"), sides, strict=True)
    ]
