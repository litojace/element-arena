"""A champion in a scene: one of the posing puppets (../puppet), as its pose file
has it, set down where the scene says."""

import json
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).parent
sys.path += [str(HERE.parent / "puppet"), str(HERE.parent / "box-3d")]
from box_model import paint  # noqa: E402
from report import faults  # noqa: E402
from report import work_out as work_out_pose  # noqa: E402


def _hex(color) -> str:
    return "#" + "".join(f"{round(v * 255):02x}" for v in color)


def _mesh(name, points, faces, color, whole):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(paint(color))
    it = bpy.data.objects.new(name, mesh)
    it.parent = whole
    bpy.context.scene.collection.objects.link(it)
    return it


def puppet(it: dict):
    """An empty that holds its parts, in rig units about the pose's own [0, 0, 0];
    and its spots: `onHead` counted from its neck, as builds.json counts them."""
    path = HERE / it["pose"]
    pose = json.loads(path.read_text())
    if "place" in pose and pose["place"] != "room":
        raise ValueError(f"{path}: a pose for a scene is one in a room, not in {pose['place']!r}")
    view, figures, _, report = work_out_pose(pose)
    if wrong := faults(report):
        raise ValueError(f"{path} is refused: {'; '.join(wrong)}")
    whole = bpy.data.objects.new(it["name"], None)
    bpy.context.scene.collection.objects.link(whole)
    own = lambda at: (Vector(at) - view.room((0, 0, 0))) / view.true
    left_out = set(it.get("without", []))
    for figure in figures:
        for part in figure.parts:
            if part.name not in left_out:
                points = [tuple(own(p)) for p in part.points]
                _mesh(part.id, points, part.faces, _hex(part.color), whole)
    spots = {}
    for name, spot in it.get("onHead", {}).items():
        spots[name] = own(figures[0].on_head(spot))
        _eye(name, spots[name], whole)
    return whole, spots


def _eye(name: str, at: Vector, whole):
    """A dark ball, so that a picture shows where it looks. Rays go through it."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8)
    it = bpy.context.object
    it.name = name
    it.data.materials.append(paint("#1c1730"))
    it.parent, it.matrix_local = whole, Matrix.Translation(at) @ Matrix.Scale(4, 4)
    it.hide_viewport = True
