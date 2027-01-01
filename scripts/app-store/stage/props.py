"""What stands on the App Store stage: cut-out figures and the phone."""
import math
import os

import bpy
import numpy as np
import shaders
from PIL import Image
from scipy import ndimage as nd

TALLEST = 1500   # px a cut-out is kept at: more than any figure shows
ROUND = .16      # how far in from its edge a figure is rounded, of its size
AIR = 60         # px kept round a cut-out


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


def _trimmed(path, work):
    """The cut-out without its empty sides, and the directions its surface
    would face if it were a soft toy: (art, normals, width to height)."""
    im = Image.open(path).convert("RGBA")
    rows, cols = np.where(np.asarray(im)[..., 3] > 100)
    if not len(rows):
        raise SystemExit(f"{path}: an empty cut-out")
    im = im.crop((max(0, cols.min() - AIR), max(0, rows.min() - AIR), min(im.width, cols.max() + AIR), rows.max() + 2))
    if im.height > TALLEST:
        im = im.resize((round(im.width * TALLEST / im.height), TALLEST), Image.LANCZOS)
    name = os.path.splitext(os.path.basename(path))[0]
    art, normals = (os.path.join(work, f"{name}{end}.png") for end in ("", "-normals"))
    im.save(art)
    reach = min(im.size) * ROUND
    deep = np.clip(nd.distance_transform_edt(np.asarray(im)[..., 3] > 127) / reach, 0, 1)
    high = nd.gaussian_filter(np.sqrt(1 - (1 - deep) ** 2) * reach, im.height * .008)
    down, right = np.gradient(high)
    way = np.dstack([-right, down, np.ones_like(high)])
    way /= np.linalg.norm(way, axis=2, keepdims=True)
    Image.fromarray(((way * .5 + .5) * 255).astype(np.uint8)).save(normals)
    return art, normals, im.width / im.height


def figure(path, work, at, tall, own, flip=False):
    """A cut-out standing upright at `at`, facing us: parallel to the picture."""
    art, normals, ratio = _trimmed(path, work)
    w = tall * ratio
    l, r = (1, 0) if flip else (0, 1)
    name = "figure:" + os.path.basename(art)[:-4]
    points = [(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, tall), (-w / 2, 0, tall)]
    o = _mesh(name, points, [(0, 1, 2, 3)], shaders.drawn(name, art, normals, own), [(l, 0), (r, 0), (r, 1), (l, 1)])
    o.location = at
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
