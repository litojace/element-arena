"""Measures a boss's turned face in Blender (README.md).

    python3 measure.py <folder of export.ts> <name> <out folder>

The head is the solid the game sculpts it from. Its approved front face is laid
on that solid as decals, straight from the front, and the solid is turned as
each view turns it. Writes, for every view: `<name>-<v>-form.png` (the bare
head), `<name>-<v>-model.png` (with its face), and `<name>.json`: where each
feature is then, how wide it is and how much of it is seen.
"""

import base64
import io
import json
import math
import sys

import bpy
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes

folder, name, out = sys.argv[1:4]
head = json.load(open(f"{folder}/{name}.json"))
LEFT, TOP, RIGHT, BOTTOM = head["box"]
WIDE, TALL = RIGHT - LEFT, BOTTOM - TOP
# A decal's softest edge (a blush) is no edge of a feature.
SOLID = 0.6
FEATURES = {"near eye": 0, "mouth": 1, "far eye": 2}


def turn(view):
    """Body to screen, y up and z to us: bowed, turned, looked down on (kit/view.ts)."""
    yaw = math.radians(view["yaw"])

    def down(deg):
        c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
        return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])

    c, s = math.cos(yaw), math.sin(yaw)
    round_ = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return down(view["tilt"]) @ round_ @ down(view["bow"])


def picture(address):
    return np.asarray(
        Image.open(io.BytesIO(base64.b64decode(address.split(",")[1]))).convert("RGBA")
    ).astype(np.float32) / 255


def over(below, above):
    a = above[..., 3:]
    alpha = a + below[..., 3:] * (1 - a)
    color = above[..., :3] * a + below[..., :3] * below[..., 3:] * (1 - a)
    return np.concatenate([color / np.maximum(alpha, 1e-5), alpha], axis=2)


def blender_image(what, pixels):
    h, w = pixels.shape[:2]
    image = bpy.data.images.new(what, w, h, alpha=True, float_buffer=True)
    image.colorspace_settings.name = "Non-Color"
    image.alpha_mode = "CHANNEL_PACKED"
    image.pixels.foreach_set(pixels[::-1].astype(np.float32).ravel())
    image.pack()
    return image


front = head["drawn"][0]
eyes, mouth = picture(front["eyes"]), picture(front["mouth"])
face = over(mouth, eyes)
# The same features as flat marks: red, green and blue, one for each.
middle = int(-LEFT * head["fine"])
marks = np.zeros_like(eyes)
seen = eyes[..., 3] > SOLID
marks[:, :middle, 0] = seen[:, :middle]
marks[:, middle:, 2] = seen[:, middle:]
marks[..., 1] = mouth[..., 3] > SOLID
marks[..., 3] = 1

nx, ny, nz = head["solid"]["count"]
values = np.frombuffer(base64.b64decode(head["solid"]["values"]), np.float32)
values = np.pad(values.reshape(nz, ny, nx), 1, constant_values=9)
verts, faces, _, _ = marching_cubes(values, 0)
body = (verts[:, ::-1] - 1) * head["step"] + np.array(head["from"])
AHEAD = turn(head["views"][0])


def decal_places(points):
    at = points @ AHEAD.T
    return np.stack([(at[:, 0] - LEFT) / WIDE, (at[:, 1] + BOTTOM) / TALL], axis=1)


def solid_at(points):
    """The solid's distance at body points, between its samples."""
    where = (points - np.array(head["from"])) / head["step"] + 1
    return map_coordinates(values, where[:, ::-1].T, order=1, mode="nearest")


def before_sliding(points, slid):
    """The places on its skin whose features a slide brings to these points."""
    if not slid:
        return points
    line = np.full(len(points), float(head["axis"]))
    side = np.zeros(len(points))
    balls = head.get("balls")
    if balls:
        on_ball = points[:, 1] > balls["above"]
        line[on_ball] = balls["ahead"]
        side[on_ball] = np.sign(points[on_ball, 0]) * balls["apart"]
    around = np.arctan2(points[:, 0] - side, points[:, 2] - line) + math.radians(slid)
    way = np.stack([np.sin(around), np.zeros_like(around), np.cos(around)], axis=1)
    foot = np.stack([side, points[:, 1], line], axis=1)
    out_ = np.zeros_like(around)
    for _ in range(60):
        out_ = np.maximum(0, out_ - solid_at(foot + way * out_[:, None]) * 0.8)
    return foot + way * out_[:, None]


def faces_us(points, tris):
    """Each corner's way out, toward the front camera: no decal on its back."""
    at = points @ AHEAD.T
    a, b, c = at[tris[:, 0]], at[tris[:, 1]], at[tris[:, 2]]
    out_ = np.cross(b - a, c - a)
    total = np.zeros_like(at)
    for i in range(3):
        np.add.at(total, tris[:, i], out_)
    way = total[:, 2] / np.maximum(np.linalg.norm(total, axis=1), 1e-9)
    return way


def mesh_of(what, points, tris, material):
    mesh = bpy.data.meshes.new(what)
    mesh.from_pydata(points.tolist(), [], tris.tolist())
    mesh.polygons.foreach_set("use_smooth", [True] * len(tris))
    uv = mesh.uv_layers.new(name="front").data
    places = decal_places(points)[tris.ravel()]
    uv.foreach_set("uv", places.astype(np.float32).ravel())
    mesh.materials.append(material)
    thing = bpy.data.objects.new(what, mesh)
    bpy.context.scene.collection.objects.link(thing)
    return thing


def material(what, image, clay, see_through=False):
    """`clay`: the form's own color, lit; none for flat marks."""
    made = bpy.data.materials.new(what)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    nodes.clear()
    end = nodes.new("ShaderNodeOutputMaterial")
    decal = nodes.new("ShaderNodeTexImage")
    decal.image = image
    decal.extension = "CLIP"
    flat = nodes.new("ShaderNodeEmission")
    links.new(decal.outputs["Color"], flat.inputs["Color"])
    if see_through:
        under = nodes.new("ShaderNodeBsdfTransparent")
    else:
        under = nodes.new("ShaderNodeBsdfDiffuse")
        under.inputs["Color"].default_value = (*clay, 1)
    shows = nodes.new("ShaderNodeMath")
    shows.operation = "MULTIPLY"
    links.new(decal.outputs["Alpha"], shows.inputs[0])
    ahead = nodes.new("ShaderNodeAttribute")
    ahead.attribute_name = "ahead"
    links.new(ahead.outputs["Fac"], shows.inputs[1])
    mix = nodes.new("ShaderNodeMixShader")
    links.new(shows.outputs[0], mix.inputs[0])
    links.new(under.outputs[0], mix.inputs[1])
    links.new(flat.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], end.inputs["Surface"])
    return made


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 4
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 2
scene.cycles.transparent_max_bounces = 8
scene.render.film_transparent = True
scene.render.threads_mode = "FIXED"
scene.render.threads = 1
scene.view_settings.view_transform = "Raw"
FINE = 2
scene.render.resolution_x, scene.render.resolution_y = WIDE * FINE, TALL * FINE
world = bpy.data.worlds.new("sky")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.53, 0.6, 1)
scene.world = world
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy = 1.6
sun.rotation_euler = (math.radians(48), 0, math.radians(-35))
scene.collection.objects.link(sun)
camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
camera.data.type = "ORTHO"
camera.data.ortho_scale = max(WIDE, TALL)
camera.location = ((LEFT + RIGHT) / 2, -600, -(TOP + BOTTOM) / 2)
camera.rotation_euler = (math.pi / 2, 0, 0)
camera.data.clip_end = 2000
scene.collection.objects.link(camera)
scene.camera = camera

CLAY = (0.62, 0.58, 0.55)
blank = np.zeros_like(face)
SKINS = {
    what: material(what, blender_image(what, pixels), CLAY)
    for what, pixels in (("form", blank), ("model", face), ("marks", marks))
}
solid = mesh_of("head", body, faces, SKINS["form"])
solid.data.attributes.new("ahead", "FLOAT", "POINT")


def dress(view):
    """Lay the front face on it, slid round as this view slides it."""
    skin = before_sliding(body, view.get("slid"))
    way = faces_us(skin, faces)
    # Marching cubes may wind either way: the front of a head faces the front.
    way *= np.sign(way[np.argmax((skin @ AHEAD.T)[:, 2])])
    solid.data.attributes["ahead"].data.foreach_set(
        "value", np.clip(way * 8, 0, 1).astype(np.float32)
    )
    places = decal_places(skin)[faces.ravel()]
    solid.data.uv_layers["front"].data.foreach_set("uv", places.astype(np.float32).ravel())

glasses = None
if head.get("ahead"):
    worn = picture(front["worn"])
    # Flat and upright before the eyes as the front shows them.
    near = head["ahead"] + (np.array([0, 137, -1]) @ AHEAD.T)[2]
    halves = ((LEFT, 0), (0, RIGHT))
    corners = np.array(
        [
            [x, -y, near]
            for l, r in halves
            for x, y in ((l, TOP), (r, TOP), (r, BOTTOM), (l, BOTTOM))
        ]
    )
    plate = corners @ AHEAD
    glasses = mesh_of(
        "glasses",
        plate,
        np.array([[0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7]]),
        material("glasses", blender_image("glasses", worn), CLAY, see_through=True),
    )
    shown = glasses.data.attributes.new("ahead", "FLOAT", "POINT")
    shown.data.foreach_set("value", [1.0] * 8)


def worn_at(slid):
    """The glasses, each half slid round the ball it is before."""
    balls, a = head["balls"], math.radians(-slid)
    middle = np.array([[s * balls["apart"], 0, balls["ahead"]] for s in (-1,) * 4 + (1,) * 4])
    x, y, z = (plate - middle).T
    c, s = math.cos(a), math.sin(a)
    return np.stack([x * c + z * s, y, z * c - x * s], axis=1) + middle


def put(thing, points, view):
    at = points @ turn(view).T
    thing.data.vertices.foreach_set(
        "co", np.stack([at[:, 0], -at[:, 2], at[:, 1]], axis=1).astype(np.float32).ravel()
    )
    thing.data.update()


def render(path):
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255


def measured(marks_):
    found = {}
    for feature, channel in FEATURES.items():
        rows, columns = np.nonzero(
            (marks_[..., channel] > 0.5)
            & (marks_.take([c for c in range(3) if c != channel], axis=2).max(axis=2) < 0.5)
        )
        if len(columns) < 12:
            continue
        found[feature] = {
            "left": round(float(columns.min()) / FINE + LEFT, 1),
            "right": round(float(columns.max() + 1) / FINE + LEFT, 1),
            "top": round(float(rows.min()) / FINE + TOP, 1),
            "bottom": round(float(rows.max() + 1) / FINE + TOP, 1),
            "area": int(len(columns) / FINE**2),
        }
    return found


report = []
for v, view in enumerate(head["views"]):
    dress(view)
    if glasses:
        put(glasses, worn_at(view.get("slid") or 0), view)
    for what in ("form", "model", "marks"):
        solid.data.materials[0] = SKINS[what]
        put(solid, body, view)
        if glasses:
            glasses.hide_render = what != "model"
        flat = what == "marks"
        # The marks are read as they are: nothing of the clay's light in them.
        sun.hide_render = flat
        world.node_tree.nodes["Background"].inputs[1].default_value = 0 if flat else 1
        shot = render(f"{out}/{name}-{v}-{what}.png")
    edge = np.nonzero(shot[..., 3] > 0.5)[1]
    report.append(
        {
            "view": view,
            "head": [
                round(float(edge.min()) / FINE + LEFT, 1),
                round(float(edge.max() + 1) / FINE + LEFT, 1),
            ],
            "features": measured(shot),
        }
    )
for turned in report:
    for feature, it in turned["features"].items():
        ahead_ = report[0]["features"].get(feature)
        if ahead_:
            it["wide"] = round(
                (it["right"] - it["left"]) / (ahead_["right"] - ahead_["left"]), 2
            )
            it["seen"] = round(it["area"] / max(1, ahead_["area"]), 2)
json.dump(report, open(f"{out}/{name}.json", "w"), indent=1)
