"""The pop-up book of the Lobby's story panel, one picture a chapter: an open
book on a small table, the chapter's place standing up from its fold.
Modeled, lit from above and rendered with Blender (pip install bpy pillow):

  python book.py [chapter ...]

Writes story/intro/panel/painted/book-<chapter>.webp, clear all round it, and
prints where the pages lie, which story-panel.css's numbers come from. The
leads and every word are the game's own, laid over it.
"""
import math
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
from places import OUT, PLACES, cut_out, island, layer  # noqa: E402

WIDE, HIGH = 840, 850
PAGE, DEPTH = 1.0, 1.02  # a page, across and front to back
CARD_W, CARD_H = 1.86, 1.12  # the place that stands up
LEAN = 0.20  # how far a card's wings come forward
FLOOR = -1.0  # the room's floor, under the table
WORK = Path(tempfile.mkdtemp())
PEN = (0.035, 0.022, 0.018)
#: Where each card is cut from its trail: top and bottom, percent of its height.
BAND = {"c1": (16, 74), "c2": (24, 76), "c3": (6, 72), "c4": (14, 76), "c5": (12, 74), "c6": (4, 72), "c7": (10, 74), "finale": (2, 66)}
TEX = (1400, round(1400 * CARD_H / CARD_W))


# ------------------------------------------------------------ paper cards
def arch(shape, inset=0):
    """A stage's round-shouldered top."""
    w, h = shape
    mask = Image.new("L", shape, 0)
    d = ImageDraw.Draw(mask)
    r = 190
    d.rounded_rectangle((inset, inset, w - 1 - inset, h + r), r - inset, fill=255)
    return mask


def paper(picture, mask, edge=13):
    """The picture glued on card: a cream rim all round it."""
    card = mask.filter(ImageFilter.MaxFilter(edge * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
    rim = card.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1))
    out = Image.new("RGBA", picture.size, (52, 36, 30, 255))  # the pen's line
    out.paste((250, 240, 218), (0, 0), card)
    out.paste(picture.convert("RGB"), (0, 0), mask)
    out.putalpha(rim)
    return out


def cards(chapter):
    """(back card, front card or None) as files."""
    e = 27
    inner = arch(TEX, e)
    if chapter == "done":
        back, front = paper(island(TEX).convert("RGBA"), inner, 20), None
    else:
        land, sky, *_ = PLACES[chapter]
        top, bottom = BAND[chapter]
        far = cut_out(layer(f"trail-{chapter}-far"), sky, top, bottom, TEX)
        ground = cut_out(layer(f"trail-{chapter}-ground"), land, top, bottom, TEX)
        solid = ground.getchannel("A").point(lambda a: 255 if a > 140 else 0)
        # One sheet of card: no pinholes between the trees.
        solid = solid.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MinFilter(25))
        # Under the land the sky's painting may be empty: the front card hides it.
        under = Image.new("RGBA", TEX, far.resize((1, 1)).getpixel((0, 0))[:3] + (255,))
        under.alpha_composite(far)
        back = paper(under, inner, 20)
        shape = ImageChops.multiply(solid, inner)
        shape = shape.filter(ImageFilter.MinFilter(3))
        front = paper(ground, shape, 7)
    files = []
    for name, picture in (("back", back), ("front", front)):
        if picture is None:
            files.append(None)
            continue
        f = WORK / f"{chapter}-{name}.png"
        picture.save(f)
        files.append(str(f))
    return files


# --------------------------------------------------------------- materials
def material(name, color, rough=0.8, build=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = m.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = rough
    if build:
        build(m.node_tree, shader)
    return m


def srgb(h):
    c = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


def grain(low, high, stretch):
    def build(tree, shader):
        n, l = tree.nodes, tree.links
        at = n.new("ShaderNodeTexCoord")
        fit = n.new("ShaderNodeMapping")
        fit.inputs["Scale"].default_value = stretch
        noise = n.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 3.2
        noise.inputs["Detail"].default_value = 7
        noise.inputs["Distortion"].default_value = 0.6
        ramp = n.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.36, 0.64
        ramp.color_ramp.elements[0].color = (*srgb(low), 1)
        ramp.color_ramp.elements[1].color = (*srgb(high), 1)
        l.new(at.outputs["Object"], fit.inputs["Vector"])
        l.new(fit.outputs["Vector"], noise.inputs["Vector"])
        l.new(noise.outputs["Fac"], ramp.inputs["Fac"])
        l.new(ramp.outputs["Color"], shader.inputs["Base Color"])

    return build


def printed(file):
    """A picture on card: lit, but never so shaded that it goes dull."""

    def build(tree, shader):
        n, l = tree.nodes, tree.links
        tex = n.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(file)
        l.new(tex.outputs["Color"], shader.inputs["Base Color"])
        l.new(tex.outputs["Color"], shader.inputs["Emission Color"])
        shader.inputs["Emission Strength"].default_value = 0.30
        l.new(tex.outputs["Alpha"], shader.inputs["Alpha"])

    return build


# ------------------------------------------------------------------ shapes
def mesh(name, verts, faces, mat, uv=None, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if uv:
        layer_ = me.uv_layers.new()
        for loop in me.loops:
            layer_.data[loop.index].uv = uv[loop.vertex_index]
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    return ob


def block(name, low, high, mat, bevel=0.015):
    x0, y0, z0 = low
    x1, y1, z1 = high
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    ob = mesh(name, v, f, mat)
    b = ob.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = bevel, 3
    return ob


def swell(x):
    """How high a page lies, from the gutter (0) to its free edge (1)."""
    return 0.055 + 0.105 * math.sin(math.pi * min(1, x) ** 0.62) * (1 - 0.35 * x)


def pages(side, mat, sheet, lift=0.0, reach=PAGE, near=-DEPTH):
    """A block of pages: its curved top and its cut edges."""
    n = 40
    xs = [i / n for i in range(n + 1)]
    top = [(side * x * reach, y, swell(x) + lift) for x in xs for y in (near, 0.06)]
    mesh("page", top, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) if side > 0 else (2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], mat, smooth=True)
    front = [(side * x * reach, near, z) for x in xs for z in (0.03, swell(x) + lift)]
    mesh("front", front, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], sheet)
    e = side * reach
    mesh("edge", [(e, near, 0.03), (e, 0.06, 0.03), (e, 0.06, swell(1) + lift), (e, near, swell(1) + lift)], [(0, 1, 2, 3)], sheet)


def leaves(tree, shader):
    """The sheets in a book's edge: fine lines one over the other."""
    n, l = tree.nodes, tree.links
    at = n.new("ShaderNodeTexCoord")
    wave = n.new("ShaderNodeTexWave")
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 26
    wave.inputs["Distortion"].default_value = 0.7
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*srgb("#b89d72"), 1)
    ramp.color_ramp.elements[1].color = (*srgb("#efe0bd"), 1)
    l.new(at.outputs["Object"], wave.inputs["Vector"])
    l.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], shader.inputs["Base Color"])


#: The table's one turned leg and its stepped foot: (radius, height).
LEG = [(0.34, -0.105), (0.34, -0.15), (0.13, -0.19), (0.09, -0.30), (0.10, -0.42), (0.17, -0.50), (0.18, -0.56), (0.12, -0.64), (0.10, -0.72), (0.15, -0.77), (0.36, -0.81), (0.39, -0.86), (0.39, -0.89), (0.50, -0.92), (0.52, -0.95), (0.52, FLOOR)]


def turned(name, profile, at, mat, n=48):
    """A shape off the lathe, round `at`."""
    ring = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]
    verts = [(at[0] + r * c, at[1] + r * s, z) for r, z in profile for c, s in ring]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(profile) - 1) for i in range(n)]
    return mesh(name, verts, faces, mat, smooth=True)


def standing(name, file, y, tall=CARD_H):
    """A card folded down its middle, its wings forward, up from the pages."""
    n = 24
    verts, uv, faces = [], [], []
    for i in range(n + 1):
        u = i / n
        x = (u - 0.5) * CARD_W
        away = y - LEAN * abs(x) / (CARD_W / 2)
        foot = swell(abs(x)) - 0.01
        for v in (0, 1):
            verts.append((x, away, foot * (1 - v) + (tall + 0.12) * v))
            uv.append((u, v))
        if i:
            faces.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    return mesh(name, verts, faces, material(name, (1, 1, 1), 0.9, printed(file)), uv)


# ------------------------------------------------------------------- scene
def scene(chapter):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    wood = material("wood", (1, 1, 1), 0.55, grain("#8a5230", "#c98b50", (0.8, 7, 9)))
    cloth = material("cloth", srgb("#3a2f6b"), 0.75, grain("#352a63", "#483b82", (30, 30, 30)))
    page = material("paper", srgb("#fdf5e2"), 0.9, grain("#f8ecd2", "#fff8e8", (4, 4, 4)))
    sheet = material("sheets", (1, 1, 1), 0.9, leaves)

    block("cover", (-PAGE - 0.055, -DEPTH - 0.05, 0.0), (PAGE + 0.055, 0.10, 0.032), cloth, 0.012)
    for side in (-1, 1):
        pages(side, page, sheet)
    # One leaf not lying quite flat.
    pages(1, page, page, 0.012, 0.985, -DEPTH + 0.01)

    back, front = cards(chapter)
    standing("back", back, 0.04)
    if front:
        standing("front", front, -0.075)

    block("shelf", (-1.13, -DEPTH - 0.09, -0.105), (1.13, 0.2, -0.002), wood, 0.022)
    turned("leg", LEG, (0, -0.5), wood)
    # The room's floor takes only the table's shadow.
    floor = mesh("floor", [(-4, -4, FLOOR), (4, -4, FLOOR), (4, 4, FLOOR), (-4, 4, FLOOR)], [(0, 1, 2, 3)], page)
    floor.is_shadow_catcher = True

    # A big soft lamp over it and a little in front, and the room's own light.
    lamp = bpy.data.lights.new("lamp", "AREA")
    lamp.energy, lamp.size, lamp.color = 104, 1.9, (1, 0.95, 0.86)
    ob = bpy.data.objects.new("lamp", lamp)
    ob.location = (-0.9, -2.3, 3.6)
    ob.rotation_euler = (Vector((0, -0.3, 0.2)) - ob.location).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(ob)
    world = bpy.data.worlds.new("world")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.86, 0.88, 1, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.42
    sc.world = world

    cam = bpy.data.cameras.new("cam")
    cam.lens, cam.sensor_width, cam.sensor_fit = 85, 36, "HORIZONTAL"
    cam.shift_y = -95 / WIDE
    eye = bpy.data.objects.new("cam", cam)
    aim, away, pitch = Vector((0, -0.4, 0.40)), 6.0, math.radians(28)
    eye.location = aim + Vector((0, -math.cos(pitch), math.sin(pitch))) * away
    eye.rotation_euler = (aim - eye.location).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(eye)
    sc.camera = eye

    r = sc.render
    r.engine = "CYCLES"
    sc.cycles.samples, sc.cycles.use_denoising = 40, True
    sc.cycles.transparent_max_bounces = 16
    r.resolution_x, r.resolution_y, r.film_transparent = WIDE, HIGH, True
    sc.view_settings.view_transform = "Standard"
    r.use_freestyle = True
    r.line_thickness = 1.0
    view = sc.view_layers[0]
    view.use_freestyle = True
    fs = view.freestyle_settings
    fs.crease_angle = math.radians(120)
    lines = fs.linesets[0] if fs.linesets else fs.linesets.new("pen")
    lines.select_border = lines.select_silhouette = lines.select_crease = True
    # The cards are cut by their pictures, not by their mesh: no line there.
    bare = bpy.data.collections.new("bare")
    for ob in list(sc.objects):
        if ob.type == "MESH" and (ob.name == "floor" or (ob.data.materials[0].name in ("back", "front"))):
            bare.objects.link(ob)
    lines.select_by_collection = True
    lines.collection, lines.collection_negation = bare, "EXCLUSIVE"
    style = lines.linestyle or bpy.data.linestyles.new("pen")
    lines.linestyle = style
    style.color, style.thickness = PEN, 2.3
    return sc, eye


def faded(picture, reach=70):
    """The table's shadow gone before the picture's edge, not cut by it."""
    p = np.asarray(picture).astype(np.float32)
    h, w = p.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    off = np.minimum.reduce([x, y, w - 1 - x, h - 1 - y]) / reach
    shade = (p[..., :3].max(-1) < 12) & (p[..., 3] < 225)
    p[..., 3] *= np.where(shade, 0.62 * np.clip(off, 0, 1), 1)
    return Image.fromarray(p.round().astype(np.uint8))


def seen(sc, eye, x, y, z):
    p = world_to_camera_view(sc, eye, Vector((x, y, z)))
    return round(p.x * 100, 1), round((1 - p.y) * 100, 1)


def main():
    for chapter in sys.argv[1:] or [*PLACES, "done"]:
        sc, eye = scene(chapter)
        raw = WORK / f"{chapter}.png"
        sc.render.filepath = str(raw)
        bpy.ops.render.render(write_still=True)
        out = OUT / f"book-{chapter}.webp"
        faded(Image.open(raw)).save(out, quality=86, method=6, alpha_quality=90)
        print(out.name, out.stat().st_size, "bytes")
    for what, at in {
        "left page, back to front": [(-0.97, -0.45), (-0.05, -0.45), (-0.97, -DEPTH), (-0.05, -DEPTH)],
        "right page": [(0.05, -0.45), (0.97, -0.45), (0.05, -DEPTH), (0.97, -DEPTH)],
        "where the leads stand": [(-0.4, -0.3), (0.4, -0.3)],
    }.items():
        print(what, [seen(sc, eye, x, y, swell(abs(x))) for x, y in at])


if __name__ == "__main__":
    main()
