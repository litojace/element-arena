"""What stands on the App Store stage: cut-out figures and the phone."""
import math
import os

import bpy
import numpy as np
import shaders
from cutbox import measured
from PIL import Image
from scipy import ndimage as nd

TALLEST = 1500   # px a body is kept at: more than any figure shows
ROUND = .16      # how far in from its edge a figure is rounded, of its size


def _mesh(name, points, faces, material, uv=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(points, [], faces)
    if uv:
        layer = me.uv_layers.new(name="uv")
        for loop in me.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    me.materials.append(material)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def _soft_toy(path, work, grip=None):
    """The cut-out, and the directions its surface would face if it were a
    soft toy: (art, normals, its body's box in parts of its body's height,
    from the middle of its feet: left, right, bottom, top, body's half width).
    With `grip`, the art is that cut-out's instead, in the same place."""
    cut = measured(Image.open(path).convert("RGBA"), path)
    im, (l, t, r, b) = cut.art, cut.body
    if grip:
        im = Image.open(grip).convert("RGBA").crop(cut.of)
    wide, tall = r - l, b - t
    middle = (l + r) / 2
    box = [(0 - middle) / tall, (im.width - middle) / tall, (b - im.height) / tall, b / tall, wide / tall / 2]
    if tall > TALLEST:
        k = TALLEST / tall
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        wide, tall = wide * k, TALLEST
    name = os.path.splitext(os.path.basename(grip or path))[0]
    art, normals = (os.path.join(work, f"{name}{end}.png") for end in ("", "-normals"))
    im.save(art)
    reach = min(wide, tall) * ROUND
    deep = np.clip(nd.distance_transform_edt(np.asarray(im)[..., 3] > 127) / reach, 0, 1)
    high = nd.gaussian_filter(np.sqrt(1 - (1 - deep) ** 2) * reach, tall * .008)
    down, right = np.gradient(high)
    way = np.dstack([-right, down, np.ones_like(high)])
    way /= np.linalg.norm(way, axis=2, keepdims=True)
    Image.fromarray(((way * .5 + .5) * 255).astype(np.uint8)).save(normals)
    return art, normals, box


def figure(path, work, at, tall, own, flip=False, grip=None, within=None):
    """A cut-out standing upright at `at`, facing us: parallel to the picture.
    Its body is `tall`; its glow reaches past that (`body`: half width, height).
    `grip` stands another drawing of it there (_soft_toy), and `within` keeps
    only what is between that left, right, bottom and top of the world."""
    art, normals, box = _soft_toy(path, work, grip)
    left, right, low, high, half = (side * tall for side in box)
    l, r = (1, 0) if flip else (0, 1)
    if flip:
        left, right = -right, -left
    name = "figure:" + os.path.basename(art)[:-4]
    a, b, c, d = left, right, low, high
    if within:
        a, b = max(a, within[0] - at[0]), min(b, within[1] - at[0])
        c, d = max(c, within[2] - at[2]), min(d, within[3] - at[2])
        if a >= b or c >= d:
            raise SystemExit(f"{name}: nothing of it is over the device")
    points = [(a, 0, c), (b, 0, c), (b, 0, d), (a, 0, d)]
    uv = [(l + (r - l) * (x - left) / (right - left), (z - low) / (high - low)) for x, _, z in points]
    o = _mesh(name, points, [(0, 1, 2, 3)], shaders.drawn(name, art, normals, own), uv)
    o.location = at
    o["body"] = (half, tall)
    return o


def _slab(w, h, corner, front, back, material, bevel=0):
    """A rounded plate standing up: its face toward us at y `front`."""
    edge = []
    for cx, cz, start in ((w / 2, h, 0), (-w / 2, h, 90), (-w / 2, 0, 180), (w / 2, 0, 270)):
        cx, cz = cx - math.copysign(corner, cx), cz - corner if cz else corner
        edge += [(cx + corner * math.cos(math.radians(start + k * 6)), cz + corner * math.sin(math.radians(start + k * 6))) for k in range(16)]
    n = len(edge)
    points = [(x, front, z) for x, z in edge] + [(x, back, z) for x, z in edge]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    o = _mesh("slab", points, faces, material, [(x / w + .5, z / h) for x, z in edge] * 2)
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 4, "ANGLE"
    return o


def device(shape, wide, at):
    """A phone or an iPad of no make (Apple lets nobody draw its own: see
    docs/app-store-screenshots.md), standing upright on its long edge at `at`:
    its screen is an opening, parallel to the picture."""
    tall, rim = wide * shape.tall, wide * shape.rim
    metal = shaders.plastic("frame", (.10, .10, .13), .28, 1, 1)
    glass = shaders.plastic("bezel", (.004, .004, .006), .2, 0, 1)
    edge = .004 * wide
    body = _slab(wide, tall, wide * shape.corner + rim, 0, .045 * wide, metal, .006 * wide)
    face = _slab(wide - 2 * edge, tall - 2 * edge, wide * shape.corner + rim - edge, -.0015 * wide, 0, glass)
    face.location.z = edge
    opening = _slab(wide - 2 * rim, tall - 2 * rim, wide * shape.corner, -.0022 * wide, -.0016 * wide, shaders.window())
    opening.location.z = rim
    hold = bpy.data.objects.new("device", None)
    bpy.context.collection.objects.link(hold)
    for o in (body, face, opening):
        o.parent = hold
    hold.location = at
    return hold
