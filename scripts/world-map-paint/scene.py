"""The story's world, modeled and rendered in Blender (step 1 of 2).

An island in the sea in warm afternoon light, seen from high up at a slant.
Run it from a work folder:  python <repo>/scripts/world-map-paint/scene.py [scale 1.0] [samples 24]
Writes beauty.png, mist.png, cloud-<n>.png, spots.json and, as .npy, the
normals, object ids and places paint.py's pen reads there.
"""
import json
import math
import os
import random
import sys
import time

import bpy  # first: it brings bmesh and mathutils
import numpy as np
from bpy_extras.object_utils import world_to_camera_view as seen
from mathutils import Vector

import kit
import props
from clouds import cloud_mesh
from land import HALF, Land, fbm, hexc, smooth
from layout import CORE_H, CORE_W, PLAZA, REGIONS, SPIRE, SPIRE_SCALE

T0 = time.time()
SCALE = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 24
# The picture, in ground units: the core plus what bleeds past it (the
# detail panel lies over the right side, the masthead over the top).
LEFT, TOP, PIC_W, PIC_H, PX = 5.0, 3.7, 44.0, 22.4, 60
D = bpy.data
sc = kit.start()


# ------------------------------------------------------------ materials
def picture(name, rgb):
    h, w, _ = rgb.shape
    im = D.images.new(name, w, h, float_buffer=False)
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = rgb
    im.pixels.foreach_set(px.ravel())
    im.pack()
    return im


def draped(name, rgb, size, centre=(0, 0), rough=0.9, hot=None, bump=0.25):
    """A material that lays a picture flat over the ground."""
    m = D.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    N, L, b = t.nodes, t.links, t.nodes["Principled BSDF"]
    g, mp = N.new("ShaderNodeNewGeometry"), N.new("ShaderNodeVectorMath")
    mp.operation = "MULTIPLY_ADD"
    mp.inputs[1].default_value = (1 / size, 1 / size, 0)
    mp.inputs[2].default_value = (0.5 - centre[0] / size, 0.5 - centre[1] / size, 0)
    L.new(g.outputs["Position"], mp.inputs[0])
    tx = N.new("ShaderNodeTexImage")
    tx.image, tx.extension = picture(name, rgb), "EXTEND"
    L.new(mp.outputs[0], tx.inputs[0])
    no = N.new("ShaderNodeTexNoise")
    no.inputs["Scale"].default_value, no.inputs["Detail"].default_value = 7, 6
    L.new(g.outputs["Position"], no.inputs["Vector"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = bump, 0.08
    L.new(no.outputs[0], bp.inputs["Height"])
    L.new(bp.outputs[0], b.inputs["Normal"])
    L.new(tx.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.2
    if hot is not None:
        h = N.new("ShaderNodeTexImage")
        h.image, h.extension = picture(name + "-hot", hot), "EXTEND"
        L.new(mp.outputs[0], h.inputs[0])
        L.new(h.outputs[0], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = 1.6
    return m


# ------------------------------------------------------------- the land
land = Land()
STEP = 1 if SCALE > 0.7 else 2
z = land.z[::STEP, ::STEP]
keep = (land.inland[::STEP, ::STEP] > -1.4)
n = z.shape[0]
xy = np.linspace(-HALF, HALF, land.n)[::STEP]
co = np.stack([*np.meshgrid(xy, xy), z], -1).reshape(-1, 3).astype(np.float32)
i = np.arange(n * n).reshape(n, n)
quads = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)
ok = keep[:-1, :-1] & keep[:-1, 1:] & keep[1:, 1:] & keep[1:, :-1]
quads = quads[ok]
me = D.meshes.new("land")
me.vertices.add(len(co))
me.vertices.foreach_set("co", co.ravel())
me.loops.add(quads.size)
me.loops.foreach_set("vertex_index", quads.ravel().astype(np.int32))
me.polygons.add(len(quads))
me.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
me.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
me.update()
ground = D.objects.new("land", me)
sc.collection.objects.link(ground)
hot = land.hot[..., None] * hexc("#ff9a2e")
me.materials.append(draped("land", land.rgb, 2 * HALF, hot=hot))
ground.pass_index = 1
water = kit.solid([(-HALF, -HALF, 0), (HALF, -HALF, 0), (HALF, HALF, 0), (-HALF, HALF, 0)], [(0, 1, 2, 3)], kit.mat("tmp", "#ffffff"))


def water_picture():
    """The lagoon, the river and, round an island, the sea with its surf."""
    N = 2400
    size, c = 60.0, (8.0, 0.0)
    ax = np.linspace(-size / 2, size / 2, N, dtype=np.float32)
    x, y = np.meshgrid(ax + c[0], ax + c[1])
    inside = (np.abs(x) < HALF) & (np.abs(y) < HALF)
    out = 12 * (1 - np.hypot(x / 11.9, y / 12.2))
    near = smooth(HALF, HALF - 2.5, np.maximum(np.abs(x), np.abs(y)))
    out = out * (1 - near) + land.at(land.inland, x, y) * near
    bay = np.where(inside, land.at(land.bay, x, y), 0)
    fine, mid, wide = fbm(N, 190, 21, 4), fbm(N, 40, 22, 4), fbm(N, 9, 23, 4)
    deep = smooth(0.2, 4.5, -out + (mid - 0.5) * 2.4) * (1 - smooth(0, 0.5, bay) * 0.8)
    deep = np.maximum(deep, smooth(0.75, 1.3, bay) * 0.55)[..., None]
    col = hexc("#6fe0d2") * (1 - deep) + hexc("#2f8fc0") * deep
    far = smooth(4, 15, -out)[..., None]
    col = col * (1 - far) + hexc("#3a6fb8") * far
    col = col * (0.90 + 0.22 * wide[..., None])
    streak = fbm(N, 26, 24, 5)
    streak = np.abs(streak + (fine - 0.5) * 0.25 - 0.5)
    glint = smooth(0.016, 0.004, streak)[..., None] * 0.08
    col = col * (1 - glint) + glint
    for at, wd, a in ((0.02, 0.10, 0.95), (-0.55, 0.05, 0.6), (-1.15, 0.035, 0.4)):
        surf = smooth(wd, wd * 0.4, np.abs(out - at + (mid - 0.5) * 0.7)) * smooth(0.35, 0.5, fine + (0.3 if at > 0 else 0)) * a
        surf = (surf * (1 - smooth(0.05, 0.3, bay)))[..., None]
        col = col * (1 - surf) + surf
    for x0, y0, r in props.ISLETS:  # shallows and a line of surf round each far islet
        q = np.hypot(x - x0, (y - y0) * 1.15) / r + (mid - 0.5) * 0.5
        shoal = smooth(2.1, 1.0, q)[..., None]
        col = col * (1 - shoal * 0.8) + hexc("#6fe0d2") * shoal * 0.8
        surf = (smooth(0.09, 0.03, np.abs(q - 1.16)) * smooth(0.35, 0.5, fine + 0.1))[..., None] * 0.9
        col = col * (1 - surf) + surf
    return np.clip(col, 0, 1), size, c


rgb, size, centre = water_picture()
wm = draped("water", rgb, size, centre, rough=0.16, bump=0.12)
water.data.materials.clear()
water.data.materials.append(wm)
water.pass_index = 2
for v, (x, y) in zip(water.data.vertices, ((-22, -30), (38, -30), (38, 30), (-22, 30))):
    v.co = (x, y, 0)
print("land", round(time.time() - T0), flush=True)

# ------------------------------------------------------------ the tower
before = set(D.objects)
_, tower = kit.poster_source()
tower = "\n".join(q for q in tower.split("\n") if not q.startswith(("crag(0,0", "for a,R,H in((-.5")))
tower = tower.replace(".hide", ".hide")
had = set(kit.NS["M"])
exec(compile(tower, "tower", "exec"), kit.NS)
root = D.objects.new("spire", None)
sc.collection.objects.link(root)
new = [o for o in D.objects if o not in before and o is not root]
used = {m for o in new for m in o.data.materials if m}
for o in new:
    o.parent = root
    o.pass_index = 0  # the poster's own numbers would read as ground, sea or cloud here
for m in used:  # its bricks and mottling stay on it wherever it stands
    t = m.node_tree
    for g in [q for q in t.nodes if q.type == "NEW_GEOMETRY"]:
        links = list(g.outputs["Position"].links)
        if links:
            tc = t.nodes.new("ShaderNodeTexCoord")
            tc.object = root
            for q in links:
                t.links.new(tc.outputs["Object"], q.to_socket)
    for q in t.nodes:
        if q.type == "BEVEL":
            q.inputs["Radius"].default_value *= SPIRE_SCALE
        if q.type == "AMBIENT_OCCLUSION":
            q.inputs["Distance"].default_value *= SPIRE_SCALE
root.location = (*SPIRE, land.ground(*SPIRE) - 0.02)
root.scale = (SPIRE_SCALE,) * 3
print("tower", len(new), round(time.time() - T0), flush=True)

# ------------------------------------------------------------- the lands
st = props.Stage(land)
for build in props.LANDS:
    build(st)
print("lands", len(D.objects), round(time.time() - T0), flush=True)


# ------------------------------------------------------------ the clouds
# Each cloud is a picture of its own (they drift over the map on the screen).
CLOUDS = [kit.stamp(cloud_mesh(w, h, seed), 60 + 8 * i, -40, 0, 1.0) for i, (w, h, seed) in enumerate(((1.9, 1.0, 3), (1.15, 0.85, 5), (2.4, 0.8, 9), (0.8, 0.6, 14)))]
for o in CLOUDS:
    o.hide_render = True


# -------------------------------------------- the mist over what is closed
# One picture of all of it; mist-ids.npy's `10 + region` says whose each puff
# is. The eighth land's own mist is painted (paint.py).
wisps = [cloud_mesh(1.0, 0.62, s) for s in (11, 12, 13)]
mist = []
r = random.Random(21)
for reg in REGIONS[:7]:
    at, tries = [], 0
    while len(at) < 9 and tries < 6000:
        tries += 1
        x, y = reg.center[0] + r.uniform(-7, 7), reg.center[1] + r.uniform(-6, 6)
        if land.at(land.w[reg.order - 1], x, y) < 0.6 or land.at(land.inland, x, y) < 0.2 or any(math.hypot(x - a, y - b) < 1.7 for a, b in at):
            continue
        at.append((x, y))
        mist.append(kit.stamp(r.choice(wisps), x, y, max(land.ground(x, y), 0), r.uniform(1.0, 1.4), r.uniform(-0.5, 0.5), 0.8, index=10 + reg.order))
for o in mist:
    o.hide_render = True

# ------------------------------------------------- the camera and the sun
cam = D.cameras.new("c")
eye = D.objects.new("c", cam)
sc.collection.objects.link(eye)
sc.camera = eye
elev = math.radians(43)
look = Vector((0, 0, 0))
dist = 60
eye.location = look + Vector((0, -math.cos(elev), math.sin(elev))) * dist
eye.rotation_euler = (look - eye.location).to_track_quat("-Z", "Y").to_euler()
cam.clip_end = 300
off = (PIC_W / 2 - LEFT - CORE_W / 2, (TOP - (PIC_H - TOP - CORE_H)) / 2 + 0.5)
cam.type, cam.ortho_scale = "ORTHO", PIC_W
cam.shift_x, cam.shift_y = off[0] / PIC_W, off[1] / PIC_W
sun = D.lights.new("sun", "SUN")
sun.energy, sun.angle, sun.color = 4.3, 0.07, kit.NS["hexc"]("#ffe6b8")[:3]
so = D.objects.new("sun", sun)
sc.collection.objects.link(so)
so.rotation_euler = Vector((0.72, -0.30, -0.70)).to_track_quat("-Z", "Y").to_euler()  # from the upper left
w = D.worlds.new("w")
sc.world, w.use_nodes = w, True
bg = w.node_tree.nodes["Background"]
bg.inputs[0].default_value = kit.NS["hexc"]("#a9c4f0")
bg.inputs[1].default_value = 0.60

R = sc.render
R.engine = "CYCLES"
sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = SAMPLES, True, 4
R.resolution_x, R.resolution_y = int(PIC_W * PX), int(PIC_H * PX)
R.resolution_percentage = int(100 * SCALE)
sc.view_settings.view_transform = "Standard"
R.film_transparent = False
R.image_settings.file_format, R.image_settings.color_mode = "PNG", "RGB"
R.threads_mode, R.threads = "FIXED", os.cpu_count()
HERE = os.getcwd()

# where the screen's pins go, in percent of the core's box
bpy.context.view_layer.update()


def spot(x, y, zz=None):
    q = seen(sc, eye, Vector((x, y, land.ground(x, y) if zz is None else zz)))
    px, py = q.x * PIC_W, (1 - q.y) * PIC_H
    return [round((px - LEFT) / CORE_W * 100, 2), round((py - TOP) / CORE_H * 100, 2)]


spots = {r_.name: spot(*r_.stop) for r_ in REGIONS}
spots["plaza"], spots["spire"] = spot(PLAZA[0], PLAZA[1] - 0.9), spot(SPIRE[0], SPIRE[1] - 2.4)
json.dump(spots, open(HERE + "/spots.json", "w"), indent=1)
print(spots, flush=True)
np.savez_compressed(HERE + "/land.npz", w=land.w[:, ::3, ::3].astype(np.float16), water=land.water[::3, ::3].astype(np.float16), half=HALF)
R.filepath = HERE + "/beauty.png"
bpy.ops.render.render(write_still=True)
print("beauty", round(time.time() - T0), flush=True)

solids = [o for o in sc.objects if o.type in ("MESH", "CURVE") and o not in mist]
for o in solids:
    o.is_holdout = True
for o in mist:
    o.hide_render = False
R.film_transparent, R.image_settings.color_mode = True, "RGBA"
R.filepath = HERE + "/mist.png"
bpy.ops.render.render(write_still=True)
for o in solids:
    o.is_holdout = False
R.film_transparent, R.image_settings.color_mode = False, "RGB"
print("mist", round(time.time() - T0), flush=True)


def cloud_pictures():
    """Each cloud alone, through the same camera under the same sun."""
    everything = [o for o in sc.objects if o.type in ("MESH", "CURVE")]
    hidden = {o: o.hide_render for o in everything}
    for o in everything:
        o.hide_render = True
    keep = eye.location.copy(), cam.ortho_scale, cam.shift_x, cam.shift_y, R.resolution_x, R.resolution_y
    cam.shift_x = cam.shift_y = 0
    R.film_transparent, R.image_settings.color_mode = True, "RGBA"
    for i, o in enumerate(CLOUDS):
        o.hide_render = False
        cam.ortho_scale = 7.0
        R.resolution_x, R.resolution_y = int(7 * PX), int(3.6 * PX)
        eye.location = o.location + Vector((0, 0, 0.5)) + Vector((0, -math.cos(elev), math.sin(elev))) * dist
        R.filepath = f"{HERE}/cloud-{i}.png"
        bpy.ops.render.render(write_still=True)
        o.hide_render = True
    eye.location, cam.ortho_scale, cam.shift_x, cam.shift_y, R.resolution_x, R.resolution_y = keep
    R.film_transparent, R.image_settings.color_mode = False, "RGB"
    for o, was in hidden.items():
        o.hide_render = was


cloud_pictures()


# --------------------------------------------- what the pen needs to know
def line_pass(name, build):
    m = D.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o, e = t.nodes.new("ShaderNodeOutputMaterial"), t.nodes.new("ShaderNodeEmission")
    t.links.new(e.outputs[0], o.inputs[0])
    build(t, e)
    bpy.context.view_layer.material_override = m
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.filter_width = 1, False, 0.01
    sc.view_settings.view_transform = "Raw"
    R.image_settings.file_format, R.image_settings.color_depth = "OPEN_EXR", "32"
    bg.inputs[1].default_value = 0
    R.filepath = f"{HERE}/{name}.exr"
    bpy.ops.render.render(write_still=True)
    shot = D.images.load(R.filepath)  # as numbers, for paint.py (OpenCV may lack EXR)
    px = np.empty(shot.size[0] * shot.size[1] * 4, np.float32)
    shot.pixels.foreach_get(px)
    np.save(f"{HERE}/{name}.npy", px.reshape(shot.size[1], shot.size[0], 4)[::-1, :, :3])


def normal(t, e):
    g, v = t.nodes.new("ShaderNodeNewGeometry"), t.nodes.new("ShaderNodeVectorMath")
    v.operation, v.inputs[1].default_value, v.inputs[2].default_value = "MULTIPLY_ADD", (0.5,) * 3, (0.5,) * 3
    t.links.new(g.outputs["Normal"], v.inputs[0])
    t.links.new(v.outputs[0], e.inputs[0])


def ids(t, e):
    oi, c, k = t.nodes.new("ShaderNodeObjectInfo"), t.nodes.new("ShaderNodeCameraData"), t.nodes.new("ShaderNodeCombineXYZ")
    t.links.new(oi.outputs["Random"], k.inputs[0])
    t.links.new(c.outputs["View Z Depth"], k.inputs[1])
    t.links.new(oi.outputs["Object Index"], k.inputs[2])
    t.links.new(k.outputs[0], e.inputs[0])


def place(t, e):
    g, v = t.nodes.new("ShaderNodeNewGeometry"), t.nodes.new("ShaderNodeVectorMath")
    v.operation, v.inputs[1].default_value = "ADD", (100,) * 3  # light can't be negative
    t.links.new(g.outputs["Position"], v.inputs[0])
    t.links.new(v.outputs[0], e.inputs[0])


line_pass("mist-ids", ids)
for o in mist:
    o.hide_render = True
for name, build in (("normal", normal), ("ids", ids), ("place", place)):
    line_pass(name, build)
print("all", round(time.time() - T0), flush=True)
