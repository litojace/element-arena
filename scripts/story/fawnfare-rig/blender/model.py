"""Fawnfare as a plain jointed model in Blender: the measure, not the picture.

  pip install bpy
  npx tsx scripts/story/fawnfare-rig/blender/skeleton.ts > skeleton.json
  python3 scripts/story/fawnfare-rig/blender/model.py skeleton.json OUT [pose,...]

Each pose is rendered from the side, the front, behind and three quarters,
through a flat camera tilted down as far as the game sees the ground
(body-plan.ts GROUND_RISE), 200 x 185 art units with the ground's middle 168
units down, so a render lies exactly under the drawing.
"""
import json
import math
import sys

import bpy
from mathutils import Vector

GROUND_RISE = 0.12
SIDE_MIDDLE = 16  # the side view's ground middle, right of the box's own
VIEWS = {"left": 90, "down": 0, "up": 180, "quarter": 40}
PX = 3

src, out = sys.argv[1], sys.argv[2]
only = sys.argv[3].split(",") if len(sys.argv) > 3 else None

# The model: forward (its nose) is +Y, up is Z, its right is +X from behind.
at = lambda p, s=0.0: Vector((p.get("s", s), p["f"], p["h"]))


def material(name, rgb):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
    return m


def ball(where, size, mat, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, location=where, rotation=turn)
    o = bpy.context.object
    o.scale = size
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()


def bone(a, b, ra, rb, mat):
    d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=ra, radius2=rb, depth=max(d.length, 0.01), location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    ball(a, (ra,) * 3, mat)
    ball(b, (rb,) * 3, mat)


def build(p):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    coat, near, far, dark, pale = (
        material("coat", (0.62, 0.36, 0.16)),
        material("left", (0.85, 0.55, 0.28)),
        material("right", (0.36, 0.5, 0.75)),
        material("hoof", (0.1, 0.05, 0.03)),
        material("joint", (0.9, 0.1, 0.1)),
    )
    c, tilt = at(p["body"]), p["pitch"]
    along = lambda f, h: c + Vector((0, f * math.cos(p["pitch"]) - h * math.sin(p["pitch"]), h * math.cos(p["pitch"]) + f * math.sin(p["pitch"])))
    ball(along(13, 0), (19, 21, 14.5), coat, (tilt, 0, 0))
    ball(along(-6, 1.5), (16, 24, 12.5), coat, (tilt, 0, 0))
    ball(along(-18, -0.5), (20, 15.5, 15.5), coat, (tilt, 0, 0))
    root, top = at(p["neckRoot"]), at(p["head"])
    bone(root, top, 10.5, 8.6, coat)
    # The head: 41 wide, 35 high, its middle over and before the neck's top.
    a = p["nose"]
    on = lambda f, h: top + Vector((0, f * math.cos(a) - h * math.sin(a), h * math.cos(a) + f * math.sin(a)))
    ball(on(5, 17), (41, 37, 35), coat, (a, 0, 0))
    ball(on(40, 1), (16, 24, 13), coat, (a, 0, 0))
    for leg in p["legs"]:
        fore = leg["leg"].startswith("fore")
        m = near if leg["leg"].endswith("L") else far
        t, j, f = at(leg["top"]), at(leg["joint"]), at(leg["fetlock"])
        bone(t, j, 4.9 if fore else 6.2, 3.3, m)
        bone(j, f, 3.3, 2.7, m)
        ball(j, (3.7,) * 3, pale)
        if p["name"] not in ("rest", "sleep"):
            bone(f, f + Vector((0, 1.5, -3.4)), 2.7, 3.6, dark)
    bpy.ops.mesh.primitive_plane_add(size=600)
    bpy.context.object.data.materials.append(material("floor", (0.7, 0.76, 0.66)))


def camera(view):
    yaw = math.radians(VIEWS[view])
    # The side view looks at its left: from -X.
    pitch = math.asin(GROUND_RISE)
    far = 500
    look = Vector((-math.sin(yaw), math.cos(yaw), 0))
    middle = Vector((0, 0, 0))
    eye = middle + look * far * math.cos(pitch) + Vector((0, 0, far * math.sin(pitch)))
    data = bpy.data.cameras.new(view)
    data.type = "ORTHO"
    data.ortho_scale = 200
    data.clip_end = 2000
    cam = bpy.data.objects.new(view, data)
    bpy.context.collection.objects.link(cam)
    cam.location = eye
    cam.rotation_euler = (middle - eye).to_track_quat("-Z", "Y").to_euler()
    # The ground's middle at (100, 168) of the 200 x 185 box; side: 116.
    data.shift_x = -(SIDE_MIDDLE if view == "left" else 0) / 200
    near = {"left": 12, "down": 21.5, "up": 23.5, "quarter": 16}[view]
    data.shift_y = ((168 - 92.5) - near * GROUND_RISE) / 200
    return cam


scene = bpy.context.scene
bpy.ops.preferences.addon_enable(module="cycles")
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 10
scene.cycles.use_denoising = False
scene.render.resolution_x, scene.render.resolution_y = 200 * PX, 185 * PX
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.85, 0.9, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.7

for p in json.load(open(src)):
    if only and p["name"] not in only:
        continue
    build(p)
    light = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    light.data.energy = 2.2
    light.data.angle = 0.3
    light.rotation_euler = (math.radians(-25), math.radians(20), 0)
    bpy.context.collection.objects.link(light)
    for view in VIEWS:
        scene.camera = camera(view)
        scene.render.filepath = f"{out}/{p['name']}-{view}.png"
        bpy.ops.render.render(write_still=True)
