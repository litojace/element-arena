"""The low stone wall the title screen's friends fool about on, built and lit
in Blender (paint.py inks it): two courses of rough blocks under a cap of
broad slabs, pebbles at its foot. One unit is one pixel of the 1200 x 800
picture; its top's front edge is at y 634, its foot at y 752.

    python scripts/welcome-art/wall.py <work folder> [samples 32]

Writes wall-beauty, wall-normal and wall-ids.png (2400 x 1600). Needs bpy.
"""
import math
import random
import sys
from pathlib import Path

import bpy  # first: it brings bmesh and mathutils with it
import bmesh
from mathutils import Vector, noise

OUT = Path(sys.argv[1])
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 32
WIDE, TALL = 1200, 800
PITCH = math.radians(15)  # how far the camera looks down
LEFT, RIGHT = 26, 1174
EDGE, FOOT = 634, 752  # the cap's front edge and the ground, in pixels
DEEP = 196  # the wall's top, front to back
CAP = 34
random.seed(5)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def linear(color: str) -> tuple[float, ...]:
    parts = [int(color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in parts) + (1.0,)


def high(y: float) -> float:
    """How high over the ground something on the front face is, from its pixel row."""
    return (FOOT - y) / math.cos(PITCH)


def material(name: str, color: str, moss: float = 0) -> bpy.types.Material:
    """Mottled stone, worn pale at its edges, dark where stones meet; moss on what faces up."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    shader = n["Principled BSDF"]
    shader.inputs["Roughness"].default_value = 0.85
    where = n.new("ShaderNodeNewGeometry")

    def spots(size: float, detail: float):
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = 1 / size
        t.inputs["Detail"].default_value = detail
        link(where.outputs["Position"], t.inputs["Vector"])
        return t.outputs[0]

    def ranged(value, low, high_, to_low, to_high):
        r = n.new("ShaderNodeMapRange")
        for i, v in enumerate((low, high_, to_low, to_high), 1):
            r.inputs[i].default_value = v
        link(value, r.inputs[0])
        return r.outputs[0]

    def mixed(amount, a, b):
        x = n.new("ShaderNodeMix")
        x.data_type = "RGBA"
        link(amount, x.inputs[0])
        for slot, v in ((6, a), (7, b)):
            if isinstance(v, str):
                x.inputs[slot].default_value = linear(v)
            else:
                link(v, x.inputs[slot])
        return x.outputs[2]

    tone = n.new("ShaderNodeHueSaturation")
    tone.inputs["Color"].default_value = linear(color)
    link(ranged(spots(46, 5), 0.3, 0.7, 0.74, 1.24), tone.inputs["Value"])
    stone = mixed(ranged(spots(7, 2), 0.62, 0.72, 0, 0.35), tone.outputs[0], "#5d4a5c")
    bevel = n.new("ShaderNodeBevel")
    bevel.samples = 6
    bevel.inputs["Radius"].default_value = 5
    along = n.new("ShaderNodeVectorMath")
    along.operation = "DOT_PRODUCT"
    link(bevel.outputs[0], along.inputs[0])
    link(where.outputs["Normal"], along.inputs[1])
    stone = mixed(ranged(along.outputs["Value"], 0.985, 0.88, 0, 0.5), stone, "#fff0dc")
    if moss:
        up = n.new("ShaderNodeSeparateXYZ")
        link(where.outputs["Normal"], up.inputs[0])
        patch = n.new("ShaderNodeMath")
        patch.operation = "MULTIPLY"
        link(ranged(up.outputs["Z"], -0.1, 0.5, 0.25, 1), patch.inputs[0])
        link(ranged(spots(70, 6), 0.62 - moss, 0.66 - moss, 0, 1), patch.inputs[1])
        green = mixed(ranged(spots(12, 3), 0.35, 0.65, 0, 1), "#5d8038", "#93b653")
        stone = mixed(patch.outputs[0], stone, green)
    ao = n.new("ShaderNodeAmbientOcclusion")
    ao.samples = 8
    ao.inputs["Distance"].default_value = 26
    link(stone, ao.inputs[0])
    near = n.new("ShaderNodeVectorMath")
    near.operation = "SCALE"
    link(stone, near.inputs[0])
    link(ranged(ao.outputs["AO"], 0.2, 0.95, 0.36, 1), near.inputs["Scale"])
    link(near.outputs[0], shader.inputs["Base Color"])
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.5
    bump.inputs["Distance"].default_value = 3
    link(spots(9, 6), bump.inputs["Height"])
    link(bump.outputs[0], shader.inputs["Normal"])
    return m


STONES = [material(f"stone{i}", c, 0.0) for i, c in enumerate(("#b7a3ab", "#a593a4", "#c4b0ae", "#9a8a9e", "#b59d9a"))]
SLABS = [material(f"slab{i}", c, 0.045) for i, c in enumerate(("#cdbbb9", "#c2afb4", "#d3c3bb"))]
PEBBLES = [material(f"pebble{i}", c) for i, c in enumerate(("#a898a6", "#c2aea6", "#8f8094"))]
EARTH = material("earth", "#a9794f", 0.02)
SHADE = material("shade", "#4a3a48")
count = 0


def rough(low: Vector, top: Vector, mat: bpy.types.Material, wear: float, soft: float) -> None:
    """A block cut by hand between two corners: rounded, a little uneven."""
    global count
    size, middle = top - low, (low + top) / 2
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=soft, segments=3, profile=0.6, affect="EDGES")
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 24], cuts=5, use_grid_fill=True)
    away = Vector((random.random() * 900, random.random() * 900, 0))
    for v in bm.verts:
        v.co += noise.noise_vector((v.co + away) / 60) * wear + noise.noise_vector((v.co + away) / 19) * wear * 0.3
    made(bm, middle, mat)


def made(bm: bmesh.types.BMesh, middle: Vector, mat: bpy.types.Material) -> None:
    global count
    count += 1
    mesh = bpy.data.meshes.new(f"part{count}")
    bm.to_mesh(mesh)
    bm.free()
    for face in mesh.polygons:
        face.use_smooth = True
    mesh.materials.append(mat)
    thing = bpy.data.objects.new(mesh.name, mesh)
    thing.location = middle
    thing.pass_index = count
    scene.collection.objects.link(thing)


def course(bottom: float, top: float, shift: float, narrow: float, wide: float) -> None:
    x = LEFT + 14 - shift
    while x < RIGHT - 14:
        end = x + random.uniform(narrow, wide)
        if RIGHT - 14 - end < narrow * 0.6:
            end = RIGHT - 14
        a, b = max(x, LEFT + 14), min(end, RIGHT - 14)
        out = random.uniform(-5, 4)
        rough(Vector((a + 1.5, out, bottom + 1.5)), Vector((b - 1.5, DEEP - 12, top - 1.5)), random.choice(STONES), 5, 9)
        x = end


under = high(EDGE) - CAP
half = under * 0.52
course(-14, half, 40, 92, 170)
course(half, under, 96, 80, 150)
# What is dark between the stones.
rough(Vector((LEFT + 24, 14, -10)), Vector((RIGHT - 24, DEEP - 20, high(EDGE) - 9)), SHADE, 0, 3)
x = LEFT
for i, wide in enumerate((206, 252, 188, 270, 232)):
    rough(Vector((x + 1.5, -13 + random.uniform(-4, 3), under)), Vector((x + wide - 1.5, DEEP, high(EDGE))), SLABS[i % 3], 4, 9)
    x += wide
# A strip of trodden earth, higher in the middle, and pebbles on it.
bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=24, radius=1)
for v in bm.verts:
    # Its rim wanders, as a patch of ground does.
    wander = 1 + 0.16 * noise.noise(Vector((v.co.x * 3.2, v.co.y * 1.3, 4))) + 0.07 * noise.noise(Vector((v.co.x * 11, v.co.y * 4, 9)))
    v.co = Vector((v.co.x * 572, v.co.y * 92 * wander, v.co.z * 14))
    v.co += noise.noise_vector(v.co / 60) * 6
made(bm, Vector((600, -34, 0)), EARTH)
for x, y, r in ((92, 26, 13), (120, 40, 8), (386, 34, 15), (412, 48, 9), (548, 30, 7), (690, 42, 12), (664, 54, 7), (930, 36, 16), (962, 50, 9), (1096, 32, 11), (250, 52, 7), (820, 56, 8)):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    away = Vector((x, y, 0))
    for v in bm.verts:
        v.co = Vector((v.co.x * r * 1.35, v.co.y * r, v.co.z * r * 0.8)) * (1 + 0.16 * noise.noise(v.co * 1.4 + away))
    made(bm, Vector((x, -y - 14, 9 + r * 0.3)), random.choice(PEBBLES))

eye = bpy.data.objects.new("eye", bpy.data.cameras.new("eye"))
scene.collection.objects.link(eye)
scene.camera = eye
eye.data.type = "ORTHO"
eye.data.ortho_scale = WIDE
eye.data.clip_end = 5000
eye.rotation_euler = (math.pi / 2 - PITCH, 0, 0)
# The foot of the front face (0 up, 0 back) is seen at y FOOT.
aim = Vector((0, 0, FOOT - TALL / 2))
away = Vector((0, -math.cos(PITCH), math.sin(PITCH))) * 2000
rise = Vector((0, math.sin(PITCH), math.cos(PITCH)))
eye.location = Vector((WIDE / 2, 0, 0)) + away + rise * aim.z


def lamp(kind: str, name: str, turn: tuple[float, float, float], power: float, color: str, soft: float) -> None:
    data = bpy.data.lights.new(name, kind)
    data.energy, data.color, data.angle = power, linear(color)[:3], soft
    light = bpy.data.objects.new(name, data)
    light.rotation_euler = [math.radians(a) for a in turn]
    scene.collection.objects.link(light)


lamp("SUN", "sun", (38, -28, 0), 3.4, "#fff1d2", 0.12)
lamp("SUN", "sky", (70, 40, 0), 0.7, "#c9b8ff", 1.2)
world = bpy.data.worlds.new("air")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = linear("#d9cdf2")
world.node_tree.nodes["Background"].inputs[1].default_value = 0.55

r = scene.render
r.engine = "CYCLES"
r.resolution_x, r.resolution_y, r.resolution_percentage = WIDE, TALL, 200
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True


def shot(name: str) -> None:
    r.filepath = str(OUT / f"wall-{name}.png")
    bpy.ops.render.render(write_still=True)


shot("beauty")

# The line passes: how each face turns, and which stone it is.
scene.cycles.samples = 1
scene.cycles.use_denoising = False
scene.cycles.pixel_filter_type = "BOX"
scene.cycles.filter_width = 0.01
scene.view_settings.view_transform = "Raw"
r.image_settings.color_depth = "16"


def plain(name: str, wire) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    n.clear()
    glow, out = n.new("ShaderNodeEmission"), n.new("ShaderNodeOutputMaterial")
    link(glow.outputs[0], out.inputs[0])
    link(wire(n, link), glow.inputs[0])
    return m


def facing(n, link):
    g, half_, up = n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeVectorMath"), n.new("ShaderNodeVectorMath")
    half_.operation, half_.inputs[1].default_value = "SCALE", (0, 0, 0)
    half_.inputs["Scale"].default_value = 0.5
    up.inputs[1].default_value = (0.5, 0.5, 0.5)
    link(g.outputs["Normal"], half_.inputs[0])
    link(half_.outputs[0], up.inputs[0])
    return up.outputs[0]


def which(n, link):
    info, share = n.new("ShaderNodeObjectInfo"), n.new("ShaderNodeMath")
    share.operation = "DIVIDE"
    share.inputs[1].default_value = 100
    link(info.outputs["Object Index"], share.inputs[0])
    return share.outputs[0]


for name, wire in (("normal", facing), ("ids", which)):
    m = plain(name, wire)
    for thing in scene.objects:
        if thing.type == "MESH":
            thing.data.materials.clear()
            thing.data.materials.append(m)
    shot(name)
