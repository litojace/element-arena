"""Renders figures.py and writes where each joint falls on the page:
measure.py <out folder> [degrees], in a Python that has bpy. Blender is the
measure; the animals themselves are drawn by hub-art/animals/.

Seen from 22 degrees up, as the champions beside them are drawn: the game's
bodies stand upright on ground seen from 40.5 (docs/world-art-perspective.md,
"Fighters and bosses"). Give 40.5 to see what the ground's own angle would do
to them: one looks down on their backs, and the neck stretches.
"""
import json
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, "..", "trail-blender")]
from camera import GROUND_TILT, Camera  # noqa: E402
from figures import FIGURES, POSES, Ball, Ear, Tube  # noqa: E402

SEEN = Camera(math.radians(float(sys.argv[2])) if len(sys.argv) > 2 else GROUND_TILT)
HEADINGS = {"side": 0, "frontSide": 45, "front": 90, "backSide": -45, "back": -90}
# Side on, both look round at us a little (corgi.ts, cat.ts: `skull`).
LOOKS = {"side": 45}
W, H, FOOT, PX = 110, 80, 16, 5  # the cell, the feet's line from its foot, pixels a unit
COLORS = {"torso": "d98a45", "thigh": "c97a38", "leg0": "a86a40", "leg1": "a86a40", "leg": "e8a768", "paw": "fff4e6", "tail": "b9602a",
          "neck": "e6a25c", "skull": "f0a95f", "muzzle": "fff4e6", "nose": "2a2028", "ear": "f2b9a4"}


def material(name):
    key = next(k for k in sorted(COLORS, key=len, reverse=True) if name.startswith(k))
    m = bpy.data.materials.get(key) or bpy.data.materials.new(key)
    m.use_nodes = True
    rgb = [(int(COLORS[key][i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
    return m


def sphere(at, size, name, turn=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1)
    o = bpy.context.object
    o.matrix_world = Matrix.Translation(at) @ (turn or Matrix()) @ Matrix.Diagonal((*size, 1))
    o.data.materials.append(material(name))
    for p in o.data.polygons:
        p.use_smooth = True


def link(a, b, ra, rb, name):
    way = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=ra, radius2=rb, depth=way.length)
    o = bpy.context.object
    o.matrix_world = Matrix.Translation((a + b) / 2) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4()
    o.data.materials.append(material(name))
    for p in o.data.polygons:
        p.use_smooth = True


def build(parts, where):
    """`where` takes a point (f, l, u) of the drawings to the scene."""
    turn = where.to_3x3().to_4x4()
    for name, p in parts.items():
        put = lambda at: where @ Vector(at)
        if isinstance(p, Ball):
            sphere(put(p.at), p.size, name, turn @ Matrix.Rotation(-p.pitch, 4, "Y"))
        elif isinstance(p, Tube):
            for k, (*at, r) in enumerate(p.points):
                sphere(put(at), (r, r, r), name)
                if k:
                    *was, rw = p.points[k - 1]
                    link(put(was), put(at), rw, r, name)
        elif isinstance(p, Ear):
            a, b = put(p.root), put(p.tip)
            bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=p.wide, radius2=0.7, depth=(b - a).length)
            o = bpy.context.object
            lean = math.atan2(p.tip[1] - p.root[1], p.tip[2] - p.root[2])
            o.matrix_world = Matrix.Translation((a + b) / 2) @ turn @ Matrix.Rotation(-lean, 4, "X") @ Matrix.Diagonal((0.45, 1, 1, 1))
            o.data.materials.append(material(name))


def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine, s.cycles.device, s.cycles.samples = "CYCLES", "CPU", 24
    s.render.film_transparent, s.view_settings.view_transform = True, "Standard"
    s.render.resolution_x, s.render.resolution_y = W * PX, H * PX
    s.world = bpy.data.worlds.new("sky")
    s.world.use_nodes = True
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.5
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy, sun.data.angle = 2.6, 0.4
    sun.rotation_euler = (math.radians(38), math.radians(-18), 0)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type, cam.data.ortho_scale, cam.data.clip_end = "ORTHO", W, 900
    cam.rotation_euler = (math.pi / 2 - SEEN.tilt, 0, 0)
    # Its middle row lies this far above the feet's.
    up = H / 2 - FOOT
    back = Vector((0, -SEEN.cos, SEEN.sin))
    cam.location = back * 300 + Vector((0, SEEN.sin, SEEN.cos)) * up
    for o in (sun, cam):
        s.collection.objects.link(o)
    s.camera = cam


def page(p):
    """A point of the scene on the page: right, and down from the feet."""
    return [round(p.x, 2), round(-(p.y * SEEN.sin + p.z * SEEN.cos), 2)]


def main(out):
    os.makedirs(out, exist_ok=True)
    found = {}
    # Heights are as the side view shows them: taller in the scene by this.
    tall = Matrix.Diagonal((1, 1, 1 / SEEN.cos, 1))
    for kind, figure in FIGURES.items():
        for pose in POSES:
            fig = figure(pose)
            for heading, deg in HEADINGS.items():
                scene()
                # (f, l, u) with f to the right and l toward us, turned.
                body = Matrix.Rotation(-math.radians(deg), 4, "Z") @ Matrix.Diagonal((1, -1, 1, 1)) @ tall
                look = Matrix.Translation(body @ Vector(fig.head_at)) @ Matrix.Rotation(
                    -math.radians(deg + LOOKS.get(heading, 0)), 4, "Z") @ Matrix.Diagonal((1, -1, 1, 1))
                build(fig.body, body)
                build(fig.head, look)
                name = f"{kind}-{pose}-{heading}"
                bpy.context.scene.render.filepath = os.path.join(out, name + ".png")
                bpy.ops.render.render(write_still=True)
                spots = {k: page(body @ Vector(v)) for k, v in fig.joints.items()}
                spots |= {k: page(look @ Vector(p.tip if isinstance(p, Ear) else p.at)) for k, p in fig.head.items() if k != "skull"}
                found[name] = spots
    with open(os.path.join(out, "joints.json"), "w") as f:
        json.dump(found, f, indent=1)


main(sys.argv[1])
