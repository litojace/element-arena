"""The story's world, modeled and rendered in Blender (step 1 of 2).

Run it from a work folder:  python <repo>/scripts/world-map-paint/scene.py atlas|diorama [scale 1.0] [samples 24]
atlas: a map in warm afternoon light, seen from high up, an island in the sea.
diorama: a floating world above the clouds, each land in its own light.
Writes beauty.png, mist.png, spots.json and, as .npy, the
normals, object ids and places the pen reads there.
"""
import json
import math
import random
import sys
import time

import bpy  # first: it brings bmesh and mathutils
import bmesh
import numpy as np
from mathutils import Matrix, Vector

import kit
import props
from land import HALF, Land, fbm, hexc, smooth
from layout import CORE_H, CORE_W, PLAZA, REGIONS, SPIRE, SPIRE_SCALE

T0 = time.time()
LOOK = sys.argv[1]
SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 24
SKY = LOOK == "diorama"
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
land = Land("sky" if SKY else "sea")
if SKY:  # broken cliffs hang from the edge into the clouds
    drop = np.clip(-land.inland, 0, None)
    jag = (land.fine - 0.5) * 1.6 + (land.mid - 0.5) * 1.2
    base = np.where(land.inland > 0, land.z, 0.3)
    land.z = np.where(land.inland > 0, base, base - 8.5 * (drop / 1.0) ** 0.75 + jag * np.clip(drop * 5, 0, 1)).astype(np.float32)
    step = smooth(0.35, 0.65, np.sin(land.z * 5 + jag * 4) * 0.5 + 0.5)[..., None]
    wall = (hexc("#6a558f") * (1 - step) + hexc("#a08bc0") * step) * (0.7 + 0.6 * land.fine[..., None])
    warm = land.w[0][..., None] + land.w[5][..., None]
    wall = wall * (1 - warm * 0.75) + (hexc("#9a4c34") * (1 - step) + hexc("#d98a5c") * step) * warm * 0.75
    f = smooth(0.02, 0.10, drop)[..., None]
    land.rgb = np.clip(land.rgb * (1 - f) + wall * f, 0, 1).astype(np.float32)
STEP = 1 if SCALE > 0.7 else 2
z = land.z[::STEP, ::STEP]
keep = (land.inland[::STEP, ::STEP] > (-1.0 if SKY else -1.4))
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
    glint = smooth(0.016, 0.004, streak)[..., None] * (0.30 if SKY else 0.14)
    col = col * (1 - glint) + glint
    if not SKY:
        for at, wd, a in ((0.02, 0.10, 0.95), (-0.55, 0.05, 0.6), (-1.15, 0.035, 0.4)):
            surf = smooth(wd, wd * 0.4, np.abs(out - at + (mid - 0.5) * 0.7)) * smooth(0.35, 0.5, fine + (0.3 if at > 0 else 0)) * a
            surf = (surf * (1 - smooth(0.05, 0.3, bay)))[..., None]
            col = col * (1 - surf) + surf
    return np.clip(col, 0, 1), size, c


rgb, size, centre = water_picture()
wm = draped("water", rgb, size, centre, rough=0.16, bump=0.12)
water.data.materials.clear()
water.data.materials.append(wm)
water.pass_index = 2
if not SKY:
    for v, (x, y) in zip(water.data.vertices, ((-22, -30), (38, -30), (38, 30), (-22, 30))):
        v.co = (x, y, 0)
else:  # only inside the edge: the water spills over it
    bm = bmesh.new()
    ring_ = []
    pts = [(a, r) for a in np.linspace(0, math.tau, 260, endpoint=False) for r in [None]]
    for a, _ in pts:
        r = np.linspace(4, 14, 500)
        q = land.at(land.inland, r * np.cos(a), r * np.sin(a))
        e = r[np.argmax(q < 0.12)] if (q < 0.12).any() else 12
        ring_.append(bm.verts.new((e * math.cos(a), e * math.sin(a), 0)))
    bm.faces.new(ring_)
    bm.to_mesh(water.data)
    bm.free()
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
st = props.Stage(land, SKY)
for build in props.LANDS:
    build(st)
print("lands", len(D.objects), round(time.time() - T0), flush=True)


# ------------------------------------------------------------ the clouds
def cloud_mesh(w, h, seed):
    r = random.Random(seed)
    bm = bmesh.new()
    for _ in range(26):
        q = max(-1, min(1, r.gauss(0, 0.4)))
        top = 1 - abs(q) ** 1.5
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=h * (0.22 + 0.30 * top * r.uniform(0.6, 1)),
                                   matrix=Matrix.Translation((q * w, r.uniform(-0.6, 0.6) * h, r.uniform(0, 1) * h * top * 0.7)))
    o = kit.NS["link"](bm)
    m = o.modifiers.new("r", "REMESH")
    m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", 0.07, True
    s = o.modifiers.new("s", "SMOOTH")
    s.iterations, s.factor = 4, 0.6
    tx = D.textures.new("c", "CLOUDS")
    tx.noise_scale, tx.noise_depth = 0.6, 4
    d = o.modifiers.new("d", "DISPLACE")
    d.texture, d.strength, d.mid_level = tx, h * 0.18, 0.5
    dg = bpy.context.evaluated_depsgraph_get()
    out = D.meshes.new_from_object(o.evaluated_get(dg))
    D.objects.remove(o)
    out.materials.clear()
    out.materials.append(kit.NS["M"]["puff"])
    return out


kit.NS["M"].pop("puff", None)
kit.mat("puff", "#fff6f6", 1.0, emit=0.12 if SKY else 0.10, ec="#c9a6ee" if SKY else "#ffe9d0", mottle=0.03)
if SKY:
    puffs = [cloud_mesh(3.4, 2.0, s) for s in range(6)]
    r = random.Random(4)
    for ring_no, (count, lo, hi, zz) in enumerate(((40, 1.0, 1.12, -3.6), (44, 1.15, 1.5, -3.9), (60, 1.5, 2.2, -4.0), (90, 2.2, 3.6, -4.2))):
        for k in range(count):
            a = (k + r.random()) / count * math.tau
            q = r.uniform(lo, hi)
            x, y = 12.2 * q * math.cos(a), 12.4 * q * math.sin(a)
            if ring_no == 0 and y > 4 and abs(x) < 9:
                zz_ = zz + 1.2
            else:
                zz_ = zz
            kit.stamp(r.choice(puffs), x, y, zz_ + r.uniform(-0.5, 0.5), r.uniform(0.9, 1.7), r.uniform(0, 6.3), index=3)
    kit.solid([(-60, -40, -4.0), (80, -40, -4.0), (80, 70, -4.0), (-60, 70, -4.0)], [(0, 1, 2, 3)], kit.NS["M"]["puff"]).pass_index = 3
    # far islets drift in the open sky at the right
    for x, y, zz, s in ((17, 4.5, -0.4, 1.5), (21, 10, 0.2, 1.8), (19.5, -4, -1.2, 1.2), (-14.6, 8.5, -0.4, 1.1), (27, 2, -0.5, 1.6)):
        kit.stamp(D.meshes["islet"], x, y, zz, s)
        for q in range(4):
            kit.stamp(D.meshes["oak-a"], x + r.uniform(-0.45, 0.45) * s, y + r.uniform(-0.3, 0.3) * s, zz + 0.02, 0.8 * s)
else:
    puffs = [cloud_mesh(1.6, 0.8, s) for s in range(4)]
    r = random.Random(8)
    for x, y, s in ((-13.4, 10.6, 1.1), (-11.5, 12.8, 1.2), (13.8, 11.4, 1.2), (15.5, 9.6, 0.9), (-13.6, -10.5, 1.1), (12.8, -11.4, 1.2), (18, 1.0, 1.1), (22, 8, 1.4), (20, -8, 1.3), (27, -2, 1.3)):
        kit.stamp(r.choice(puffs), x, y, 2.6, s, r.uniform(-0.4, 0.4), index=3)


# -------------------------------------------- the mist over what is closed
# One picture of all of it; ids.npy's `10 + region` says whose each puff is
# (region 8's own is dark, and never lifts from the base picture).
kit.mat("gloom", "#6a55b8", 1.0, emit=0.10, ec="#4a35a0", mottle=0.06)
wisps = [cloud_mesh(1.0, 0.62, s) for s in (11, 12, 13)]
dark = []
for q in wisps:
    k = q.copy()
    k.materials.clear()
    k.materials.append(kit.NS["M"]["gloom"])
    dark.append(k)
mist = []
r = random.Random(21)
for reg in REGIONS:
    hidden = reg.order == 8
    spots_, tries = [], 0
    while len(spots_) < (90 if hidden else 9) and tries < 6000:
        tries += 1
        x, y = reg.center[0] + r.uniform(-7, 7), reg.center[1] + r.uniform(-6, 6)
        if land.at(land.w[reg.order - 1], x, y) < (0.30 if hidden else 0.6) or land.at(land.inland, x, y) < (0.0 if hidden else 0.2):
            continue
        if any(math.hypot(x - a, y - b) < (0.72 if hidden else 1.7) for a, b in spots_):
            continue
        spots_.append((x, y))
        o = kit.stamp(r.choice(dark if hidden else wisps), x, y, max(land.ground(x, y), 0) + (0.1 if hidden else 0.0), r.uniform(0.9, 1.5) if hidden else r.uniform(1.0, 1.4), r.uniform(-0.5, 0.5), 0.8, index=10 + reg.order)
        mist.append(o)
for o in mist:
    o.hide_render = True

# ------------------------------------------------- the camera and the sun
cam = D.cameras.new("c")
eye = D.objects.new("c", cam)
sc.collection.objects.link(eye)
sc.camera = eye
elev = math.radians(38 if SKY else 43)
look = Vector((0, 0, 0))
dist = 50 if SKY else 60
eye.location = look + Vector((0, -math.cos(elev), math.sin(elev))) * dist
eye.rotation_euler = (look - eye.location).to_track_quat("-Z", "Y").to_euler()
cam.clip_end = 300
off = (PIC_W / 2 - LEFT - CORE_W / 2, (TOP - (PIC_H - TOP - CORE_H)) / 2 + (-0.5 if SKY else 0.5))
if SKY:
    cam.sensor_fit, cam.sensor_width, cam.lens = "HORIZONTAL", 36, 36 * 45 / PIC_W
    cam.shift_x, cam.shift_y = off[0] / PIC_W, off[1] / PIC_W
else:
    cam.type, cam.ortho_scale = "ORTHO", PIC_W
    cam.shift_x, cam.shift_y = off[0] / PIC_W, off[1] / PIC_W
sun = D.lights.new("sun", "SUN")
sun.energy, sun.angle, sun.color = (3.6, 0.10, kit.NS["hexc"]("#ffd9b0")[:3]) if SKY else (4.3, 0.07, kit.NS["hexc"]("#ffe6b8")[:3])
so = D.objects.new("sun", sun)
sc.collection.objects.link(so)
so.rotation_euler = Vector((0.72, -0.30, -0.70)).to_track_quat("-Z", "Y").to_euler()  # from the upper left
w = D.worlds.new("w")
sc.world, w.use_nodes = w, True
bg = w.node_tree.nodes["Background"]
bg.inputs[0].default_value = kit.NS["hexc"]("#9f8ee6" if SKY else "#a9c4f0")
bg.inputs[1].default_value = 0.62 if SKY else 0.60

R = sc.render
R.engine = "CYCLES"
sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = SAMPLES, True, 4
R.resolution_x, R.resolution_y = int(PIC_W * PX), int(PIC_H * PX)
R.resolution_percentage = int(100 * SCALE)
sc.view_settings.view_transform = "Standard"
R.film_transparent = False
R.image_settings.file_format, R.image_settings.color_mode = "PNG", "RGB"
R.threads_mode, R.threads = "FIXED", 2
HERE = bpy.path.abspath("//") or ""
import os
HERE = os.getcwd()

# where the screen's pins go, in percent of the core's box
from bpy_extras.object_utils import world_to_camera_view as seen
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
