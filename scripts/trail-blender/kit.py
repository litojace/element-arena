"""Blender helpers for the trails: painted materials, and `Shape`, which
builds a thing out of solids into one mesh that can stand many times.

A thing stands on z = 0 round the origin, faces us (-y), and is as big as its
kind's footprint (trail/paint/*/shapes.ts) at size 1.
"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

D = bpy.data
TAU = math.tau


def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATERIALS.clear()
    return bpy.context.scene


def linear(h):
    """A #rrggbb colour in Blender's own linear light."""
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


# ---------------------------------------------------------------- materials
MATERIALS = {}


class Nodes:
    """A node tree written as calls."""

    def __init__(self, material):
        material.use_nodes = True
        self.tree = material.node_tree
        self.shader = self.tree.nodes["Principled BSDF"]

    def add(self, kind, inputs=None, **attrs):
        n = self.tree.nodes.new("ShaderNode" + kind)
        for k, v in attrs.items():
            setattr(n, k, v)
        for k, v in (inputs or {}).items():
            if isinstance(v, bpy.types.NodeSocket):
                self.tree.links.new(v, n.inputs[k])
            else:
                n.inputs[k].default_value = v
        return n

    def math(self, op, a, b=0.0):
        return self.add("Math", {0: a, 1: b}, operation=op).outputs[0]

    def ramp(self, value, lo, hi, to_lo, to_hi):
        return self.add("MapRange", {0: value, 1: lo, 2: hi, 3: to_lo, 4: to_hi}).outputs[0]

    def blend(self, a, b, t, how="MIX"):
        n = self.add("Mix", {0: t}, data_type="RGBA", blend_type=how)
        for socket, v in ((n.inputs[6], a), (n.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.tree.links.new(v, socket)
            else:
                socket.default_value = v
        return n.outputs[2]

    def strata(self, z, wobble, per):
        """Beds of rock at the heights z, 0 to 1: `per` of them to a unit,
        never quite level."""
        at = self.math("ADD", z, self.math("MULTIPLY", wobble, 0.35))
        return self.add("TexNoise", {"W": self.math("MULTIPLY", at, per), "Scale": 1.0, "Detail": 3}, noise_dimensions="1D").outputs[0]

    def set(self, name, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.tree.links.new(v, self.shader.inputs[name])
        else:
            self.shader.inputs[name].default_value = v


def painted(name, col, *, second=None, rough=0.85, metal=0.0, glow=0.0, mottle=0.16, grain=14.0, bump=0.25,
            blocks=None, wood=False, strata=None, moss=None, mossy=1.0, tips=None, worn=0.35, vary=0.10):
    """A material as a painter would lay it: mottled, worn paler on its edges,
    darker where things meet.

    second  a second colour the mottling drifts to
    blocks  (width, height, joint colour, round): courses of cut stone;
            `round` wraps them round the thing's own axis
    wood    grain and knots along x, or along y with "y"
    strata  (colour, how many to a unit): bands of rock, level
    moss    a colour that settles on what faces up, `mossy` how much of it
    tips    (colour, from, to): a paler colour that far out from the middle
    vary    how much one standing thing differs from the next
    """
    if name in MATERIALS:
        return MATERIALS[name]
    m = D.materials.new(name)
    n = Nodes(m)
    tex, geo = n.add("TexCoord").outputs["Object"], n.add("NewGeometry")
    big = n.add("TexNoise", {"Vector": tex, "Scale": 2.6, "Detail": 5}).outputs[0]
    fine = n.add("TexNoise", {"Vector": tex, "Scale": grain, "Detail": 5}).outputs[0]
    colour = linear(col)
    if second:
        colour = n.blend(colour, linear(second), n.ramp(big, 0.38, 0.64, 0, 1))
    height = fine
    if tips:
        out, near, far = tips
        flat = n.add("VectorMath", {0: tex, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]
        reach = n.add("VectorMath", {0: flat}, operation="LENGTH").outputs["Value"]
        colour = n.blend(colour, linear(out), n.ramp(reach, near, far, 0, 1))
    if strata:
        band, per = strata
        w = n.strata(n.add("SeparateXYZ", {0: tex}).outputs[2], big, per)
        colour = n.blend(colour, linear(band), n.ramp(w, 0.42, 0.60, 0, 1))
        height = n.math("ADD", fine, n.math("MULTIPLY", w, 1.4))
    if wood:
        grainy = n.add("Mapping", {"Vector": tex, "Scale": (9, 1.2, 9) if wood == "y" else (1.2, 9, 9)}).outputs[0]
        g = n.add("TexNoise", {"Vector": grainy, "Scale": 3.2, "Detail": 6, "Distortion": 0.8}).outputs[0]
        colour = n.blend(colour, linear(second or "#4f3524"), n.ramp(g, 0.45, 0.66, 0, 0.85))
        height = g
    joints = None
    if blocks:
        bw, bh, joint, wrapped = blocks
        s = n.add("SeparateXYZ", {0: tex})
        if wrapped:
            along = n.math("MULTIPLY", n.math("ARCTAN2", s.outputs[1], s.outputs[0]), wrapped)
        else:
            along = n.math("ADD", s.outputs[0], s.outputs[1])
        at = n.add("CombineXYZ", {0: along, 1: s.outputs[2]}).outputs[0]
        br = n.add("TexBrick", {"Vector": at, "Color1": (0.85,) * 3 + (1,), "Color2": (1.12,) * 3 + (1,), "Mortar": (1, 1, 1, 1),
                                "Scale": 1, "Mortar Size": min(bw, bh) * 0.05, "Mortar Smooth": 0.25, "Brick Width": bw, "Row Height": bh})
        colour = n.blend(colour, br.outputs[0], 0.8, "MULTIPLY")
        joints = br.outputs["Fac"]
        colour = n.blend(colour, linear(joint), n.math("MULTIPLY", joints, 0.8))
    lit = n.add("HueSaturation", {"Color": colour, "Value": n.ramp(big, 0.3, 0.7, 1 - mottle, 1 + mottle)}).outputs[0]
    speck = n.add("HueSaturation", {"Color": lit, "Value": n.ramp(fine, 0.3, 0.7, 0.90, 1.10)}).outputs[0]
    one = n.add("ObjectInfo").outputs["Random"]
    out = n.add("HueSaturation", {"Color": speck, "Hue": n.ramp(one, 0, 1, 0.5 - vary * 0.12, 0.5 + vary * 0.12), "Value": n.ramp(one, 0, 1, 1 - vary, 1 + vary)}).outputs[0]
    if moss:
        up = n.add("SeparateXYZ", {0: geo.outputs["Normal"]}).outputs[2]
        lay = n.math("ADD", n.math("SUBTRACT", up, 1.1 * (1 - mossy)), n.math("MULTIPLY", n.math("SUBTRACT", big, 0.5), 1.6 + 1.4 * (1 - mossy)))
        out = n.blend(out, linear(moss), n.ramp(lay, 0.62, 0.86, 0, 0.9))
    if worn:
        bevel = n.add("Bevel", {"Radius": 0.018}, samples=4).outputs[0]
        flat = n.add("VectorMath", {0: bevel, 1: geo.outputs["Normal"]}, operation="DOT_PRODUCT").outputs["Value"]
        out = n.blend(out, linear("#fff0d0"), n.ramp(flat, 0.985, 0.86, 0, worn))
    ao = n.add("AmbientOcclusion", {"Distance": 0.22}, samples=6).outputs["AO"]
    out = n.blend(out, linear("#3a2436"), n.ramp(ao, 0.75, 0.15, 0, 0.62))
    n.set("Base Color", out)
    b1 = n.add("Bump", {"Height": height, "Strength": bump, "Distance": 0.025}).outputs[0]
    if joints is not None:
        b1 = n.add("Bump", {"Height": joints, "Strength": 0.6, "Distance": 0.02, "Normal": b1}, invert=True).outputs[0]
    n.set("Normal", b1)
    n.set("Roughness", rough)
    n.set("Metallic", metal)
    n.set("Specular IOR Level", 0.22)
    if glow:
        n.set("Emission Color", linear(col))
        n.set("Emission Strength", glow)
    MATERIALS[name] = m
    return m


def hue(col, **how):
    """`painted` without a name of its own: the same colour and make are the
    same material."""
    return painted(f"{col} {sorted(how.items())}", col, **how)


def timber(col, dark="#4f3524", **how):
    return hue(col, second=dark, wood=True, **{"mottle": 0.12, "bump": 0.5, "worn": 0.4, **how})


def tinted(name, *, rough=0.95, through=0.0):
    """A material that takes each corner's own colour (`tint`): grass, leaves."""
    if name in MATERIALS:
        return MATERIALS[name]
    m = D.materials.new(name)
    n = Nodes(m)
    c = n.add("Attribute", attribute_name="tint").outputs[0]
    n.set("Base Color", c)
    n.set("Roughness", rough)
    n.set("Specular IOR Level", 0.1)
    if through:
        n.set("Subsurface Weight", through)
        n.set("Subsurface Radius", (0.05, 0.05, 0.02))
    MATERIALS[name] = m
    return m


# ------------------------------------------------------------------- shapes
class Shape:
    """A thing under construction. Every solid takes the material last named
    with `use`, and is set by the matrix last pushed with `move`."""

    def __init__(self, name, seed=1):
        self.name, self.rnd = name, random.Random(f"{name}{seed}")
        self.v, self.f, self.mi, self.sm, self.mats = [], [], [], [], []
        self.m, self.now = Matrix(), 0

    # ---- state
    def use(self, material):
        if material not in self.mats:
            self.mats.append(material)
        self.now = self.mats.index(material)
        return self

    def move(self, at=(0, 0, 0), turn=(0, 0, 0), scale=(1, 1, 1)):
        """Set where what follows is built (from the thing's own origin)."""
        from mathutils import Euler
        if not hasattr(scale, "__len__"):
            scale = (scale,) * 3
        self.m = Matrix.LocRotScale(Vector(at), Euler(turn), Vector(scale))
        return self

    def add(self, verts, faces, smooth=False):
        k = len(self.v)
        self.v += [self.m @ Vector(p) for p in verts]
        self.f += [tuple(i + k for i in q) for q in faces]
        self.mi += [self.now] * len(faces)
        self.sm += [smooth] * len(faces)
        return self

    # ---- solids
    def box(self, at, size, chamfer=0.012, turn=(0, 0, 0)):
        """A box with its edges taken off."""
        from mathutils import Euler
        c = min(chamfer, min(size) * 0.3)
        r = Euler(turn).to_matrix()
        h = [s / 2 for s in size]
        v, index = [], {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    for axis in range(3):
                        p = [sx * h[0], sy * h[1], sz * h[2]]
                        for a in range(3):
                            if a != axis:
                                p[a] -= (sx, sy, sz)[a] * c
                        index[(sx, sy, sz, axis)] = len(v)
                        v.append(r @ Vector(p) + Vector(at))
        f = []
        for axis in range(3):
            a, b = [i for i in range(3) if i != axis]
            for s in (-1, 1):
                ring = []
                for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    k = [0, 0, 0]
                    k[axis], k[a], k[b] = s, p, q
                    ring.append(index[(*k, axis)])
                f.append(tuple(ring if (s > 0) == (axis != 1) else ring[::-1]))
            for p in (-1, 1):
                for q in (-1, 1):
                    k0, k1 = [0, 0, 0], [0, 0, 0]
                    k0[axis], k1[axis] = -1, 1
                    k0[a] = k1[a] = p
                    k0[b] = k1[b] = q
                    ring = [index[(*k0, a)], index[(*k1, a)], index[(*k1, b)], index[(*k0, b)]]
                    f.append(tuple(ring if (p * q > 0) == (axis != 1) else ring[::-1]))
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    t = [index[(sx, sy, sz, i)] for i in range(3)]
                    f.append(tuple(t if sx * sy * sz > 0 else t[::-1]))
        return self.add(v, f)

    def lathe(self, profile, n=32, at=(0, 0, 0), smooth=True, wobble=0.0, close=True):
        """A profile of (radius, height) turned round the upright axis."""
        v, f, q = [], [], len(profile)
        for j, (r, z) in enumerate(profile):
            for i in range(n):
                a = i * TAU / n
                k = r * (1 + wobble * (self.rnd.random() - 0.5))
                v.append((at[0] + k * math.cos(a), at[1] + k * math.sin(a), at[2] + z))
        for j in range(q - 1):
            f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
        self.add(v, f, smooth)
        if close:
            k = len(self.v) - len(v)
            for ring, flip in ((range(n), True), (range((q - 1) * n, q * n), False)):
                ring = [k + i for i in ring]
                self.f.append(tuple(ring[::-1] if flip else ring))
                self.mi.append(self.now)
                self.sm.append(False)
        return self

    def ball(self, at, r, squash=(1, 1, 1), n=2, rough=0.0):
        """A ball; `rough` pushes its skin in and out (rocks, bushes)."""
        import bmesh
        from mathutils import noise
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1)
        off = Vector([self.rnd.uniform(-50, 50) for _ in range(3)])
        v = []
        for p in bm.verts:
            k = 1 + rough * (noise.fractal(p.co * 1.3 + off, 1.0, 2.0, 3))
            v.append([at[a] + p.co[a] * r * squash[a] * k for a in range(3)])
        f = [tuple(q.index for q in face.verts) for face in bm.faces]
        bm.free()
        return self.add(v, f, True)

    def tube(self, points, r, n=8, smooth=True, about=None):
        """A rod along the points; `r` one radius or one for each point.
        `about`: a way the rod never runs along (straight up, for a ring lying
        flat): it then bends all round without a pinch."""
        pts = [Vector(p) for p in points]
        rs = r if hasattr(r, "__len__") else [r] * len(pts)
        v, f = [], []
        for i, p in enumerate(pts):
            way = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            side = way.cross(Vector(about) if about else Vector((0, 1, 0)) if abs(way.y) < 0.9 else Vector((1, 0, 0))).normalized()
            up = side.cross(way)
            v += [p + (side * math.cos(k * TAU / n) + up * math.sin(k * TAU / n)) * rs[i] for k in range(n)]
        for i in range(len(pts) - 1):
            f += [(i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n) for k in range(n)]
        f += [tuple(range(n)), tuple(range(len(v) - 1, len(v) - n - 1, -1))]
        return self.add(v, f, smooth)

    def sheet(self, grid, smooth=True, both=False):
        """A surface through rows of points; `both`: seen from behind too."""
        rows, cols = len(grid), len(grid[0])
        v = [p for row in grid for p in row]
        f = [(j * cols + i, j * cols + i + 1, (j + 1) * cols + i + 1, (j + 1) * cols + i) for j in range(rows - 1) for i in range(cols - 1)]
        return self.add(v, f, smooth)

    def cap(self, ring, lift=0.0):
        """Closes a ring of points with a rough face that settles to one level
        toward its middle."""
        k = len(ring)
        mid = [sum(p[a] for p in ring) / k for a in range(3)]
        rows = [ring + ring[:1]]
        for u in (0.86, 0.68, 0.48, 0.28, 0.03):
            row = [tuple(mid[a] + (p[a] - mid[a]) * u for a in (0, 1)) + (mid[2] + (p[2] - mid[2]) * u ** 2 + lift * (1 - u) + self.rnd.uniform(-0.012, 0.012) * u,) for p in ring]
            rows.append(row + row[:1])
        return self.sheet(rows, smooth=False)

    def slab(self, outline, y0, y1, smooth=False):
        """An outline of (x, z) given a depth from y0 (near us) to y1."""
        q = len(outline)
        v = [(x, y0, z) for x, z in outline] + [(x, y1, z) for x, z in outline]
        f = [tuple(range(q)), tuple(range(2 * q - 1, q - 1, -1))] + [((i + 1) % q, i, q + i, q + (i + 1) % q) for i in range(q)]
        return self.add(v, f, smooth)

    def crystal(self, at, r, h, turn=(0, 0, 0), n=6):
        from mathutils import Euler
        m = Euler(turn).to_matrix()
        v = [(0, 0, h), (0, 0, 0)] + [(r * math.cos(i * TAU / n), r * math.sin(i * TAU / n), h * 0.68) for i in range(n)] + [(r * 0.8 * math.cos(i * TAU / n), r * 0.8 * math.sin(i * TAU / n), 0) for i in range(n)]
        f = [(0, 2 + i, 2 + (i + 1) % n) for i in range(n)] + [(2 + i, 2 + n + i, 2 + n + (i + 1) % n, 2 + (i + 1) % n) for i in range(n)]
        return self.add([m @ Vector(p) + Vector(at) for p in v], f)

    # ---- done
    def mesh(self):
        me = D.meshes.new(self.name)
        me.from_pydata([tuple(p) for p in self.v], [], self.f)
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", np.array(self.mi, np.int32))
        me.polygons.foreach_set("use_smooth", np.array(self.sm, bool))
        me.validate()
        me.update()
        return me


def stand(mesh, at, scale=1.0, turn=0.0, index=0, mirror=False):
    """One more of a mesh, standing in the scene."""
    o = D.objects.new(mesh.name, mesh)
    bpy.context.scene.collection.objects.link(o)
    s = scale if hasattr(scale, "__len__") else (scale,) * 3
    o.location, o.rotation_euler, o.scale = at, (0, 0, turn), (-s[0] if mirror else s[0], s[1], s[2])
    o.pass_index = index
    return o


def raw_mesh(name, co, faces, material, tint=None, smooth=True):
    """A big mesh straight from arrays: `faces` is an (n, 3) or (n, 4) table,
    `tint` a colour (linear) for each point, with a mask as its fourth."""
    me = D.meshes.new(name)
    q = faces.shape[1]
    me.vertices.add(len(co))
    me.vertices.foreach_set("co", co.astype(np.float32).ravel())
    me.loops.add(faces.size)
    me.loops.foreach_set("vertex_index", faces.astype(np.int32).ravel())
    me.polygons.add(len(faces))
    me.polygons.foreach_set("loop_start", np.arange(0, faces.size, q, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.full(len(faces), smooth))
    if tint is not None:
        a = me.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", (tint if tint.shape[1] == 4 else np.concatenate([tint, np.ones((len(co), 1))], 1)).astype(np.float32).ravel())
    me.update()
    me.materials.append(material)
    return me
