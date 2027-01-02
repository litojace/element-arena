"""The Plaza's own things (scripts/plaza-blender), stood up in the story at the
story's size, so that home is the home players walk about in."""
import json
import os
import sys

import trailkit  # noqa: F401
import bpy
import kit
from mathutils import Matrix

_PLAZA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "plaza-blender")
sys.path.append(_PLAZA)
import plazakit  # noqa: E402,F401

SIZE = 0.647  # one of the Plaza's units (100 px) in the story's


def made_by(build):
    """What `build()` stands in the scene."""
    before = set(bpy.data.objects)
    build()
    return [o for o in bpy.data.objects if o not in before]


def move(things, at, size=SIZE, turn=0.0):
    """Takes them, built round the origin, to their place. `size` may be one
    for each axis."""
    k = size if hasattr(size, "__len__") else (size,) * 3
    to = Matrix.Translation((*at, 0.0)[:3]) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Diagonal((*k, 1.0))
    for o in things:
        o.matrix_basis = to @ o.matrix_basis
    return things


def copies(things, at, size=SIZE, turn=0.0):
    """One more of them elsewhere: the same meshes."""
    fresh = []
    for o in things:
        c = o.copy()
        bpy.context.scene.collection.objects.link(c)
        fresh.append(c)
    return move(fresh, at, size, turn)


def manifest():
    """The box and the lit places of each of the Plaza's pictures."""
    here = os.path.join(_PLAZA, "..", "..", "apps", "client", "src", "plaza", "painted", "manifest.json")
    with open(here) as f:
        return json.load(f)["sprites"]


def repaint(things, old, new):
    """Where they wear one material, another: a window's glass once it is lit."""
    for o in things:
        for i, m in enumerate(o.data.materials):
            if m == old:
                o.data.materials[i] = new


def calm(much, but=()):
    """The Plaza's walls and petals shine a little of themselves, for its noon
    comes from straight above. Here they are left `much` of that."""
    for m in kit.MATERIALS.values():
        node = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if node and m not in but and not node.inputs["Emission Strength"].is_linked:
            node.inputs["Emission Strength"].default_value *= much
