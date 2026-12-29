"""Blender helpers for the world map: materials, solids, trees, houses.

Everything a builder makes stands on z = 0 round the origin; `place` and
`stamp` put it on the land. The tower's own helpers are borrowed from the
Spire's poster (scripts/spire-poster/model.py), so both share one look.
"""
import math
import random
from pathlib import Path

import bpy  # first: it brings bmesh and mathutils
import bmesh
from mathutils import Euler, Matrix, Vector

POSTER = Path(__file__).resolve().parents[1] / "spire-poster" / "model.py"
D = bpy.data


def poster_source():
    """The poster's script in parts: helpers, the tower, the floating bits."""
    text = POSTER.read_text()
    helpers, rest = text.split("# ---- materials\n", 1)
    tower, _ = rest.split("# floating bits\n", 1)
    return helpers, tower


NS = {"__name__": "poster"}


def start():
    import sys
    argv, sys.argv = sys.argv, ["model.py"]
    exec(compile(poster_source()[0], str(POSTER), "exec"), NS)
    sys.argv = argv
    return NS["sc"]


# ---- colour
def mat(name, col, rough=0.75, metal=0, emit=0, ec=None, mottle=0.2):
    """A plain painted material: mottled, darker in its corners."""
    if name in NS["M"]:
        return NS["M"][name]
    m = D.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    N, L, b = t.nodes, t.links, t.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = rough, metal
    b.inputs["Specular IOR Level"].default_value = 0.25
    if emit:
        b.inputs["Emission Color"].default_value = NS["hexc"](ec or col)
        b.inputs["Emission Strength"].default_value = emit
    geo, noise = N.new("ShaderNodeNewGeometry"), N.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = 5, 4
    L.new(geo.outputs["Position"], noise.inputs["Vector"])
    rng, hs = N.new("ShaderNodeMapRange"), N.new("ShaderNodeHueSaturation")
    for k, v in (("From Min", 0.3), ("From Max", 0.7), ("To Min", 1 - mottle), ("To Max", 1 + mottle)):
        rng.inputs[k].default_value = v
    L.new(noise.outputs[0], rng.inputs[0])
    L.new(rng.outputs[0], hs.inputs["Value"])
    hs.inputs["Color"].default_value = NS["hexc"](col)
    L.new(hs.outputs[0], b.inputs["Base Color"])
    NS["M"][name] = m
    return m


# ---- solids (thin names over the poster's)
def cyl(r, h, z, m, r2=None, n=24, loc=(0, 0), bev=0.0):
    return NS["cyl"](r, h, z, m, r2=r2, n=n, bev=bev, loc=loc)


def box(at, size, m, rot=(0, 0, 0), bev=0.0):
    return NS["box"](at, size, m, rot, bev)


def ball(at, r, m, squash=1, n=2):
    return NS["sph"](at, r, m, squash, n)


def tube(pts, r, m, loop=False):
    return NS["tube"](pts, r, m, loop)


def ring(R, r, z, m, loc=(0, 0), rot=(0, 0, 0)):
    return NS["tor"](R, r, z, m, loc, rot)


def solid(verts, faces, m, smooth=False):
    me = D.meshes.new("s")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    o = D.objects.new("s", me)
    NS["sc"].collection.objects.link(o)
    return NS["fin"](o, m, 0, smooth)


def gable(w, d, h, z, m, over=0.12):
    """A roof with a ridge along x."""
    a, b = w / 2 + over, d / 2 + over
    v = [(-a, -b, z), (a, -b, z), (a, b, z), (-a, b, z), (-a, 0, z + h), (a, 0, z + h)]
    return solid(v, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)], m)


def barrel(w, d, h, z, m, over=0.08, k=10):
    """A round roof along x, as the Coilworks' houses wear."""
    v, a, b = [], w / 2 + over, d / 2 + over
    for x in (-a, a):
        v += [(x, b * math.cos(i * math.pi / k), z + h * math.sin(i * math.pi / k)) for i in range(k + 1)]
    q = k + 1
    f = [(i, i + 1, q + i + 1, q + i) for i in range(k)] + [tuple(range(q - 1, -1, -1)), tuple(range(q, 2 * q)), (0, q, 2 * q - 1, q - 1)]
    return solid(v, f, m, False)


def cone_tent(r, h, ma, mb, n=10):
    v = [(0, 0, h)] + [(r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n), 0) for i in range(n)]
    o = solid(v, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], ma)
    o.data.materials.append(mb)
    for i, p in enumerate(o.data.polygons):
        p.material_index = i % 2
    return o


# ---- building once, standing many times
def made(build):
    """The objects `build` adds, joined into one mesh with its materials."""
    before = set(D.objects)
    build()
    new = [o for o in D.objects if o not in before]
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    bm, mats = bmesh.new(), []
    for o in new:
        me = D.meshes.new_from_object(o.evaluated_get(dg))
        me.transform(o.matrix_world)
        index = []
        for m in me.materials:
            if m not in mats:
                mats.append(m)
            index.append(mats.index(m))
        for p in me.polygons:
            p.material_index = index[p.material_index] if index else 0
        bm.from_mesh(me)
    out = D.meshes.new(build.__name__)
    bm.to_mesh(out)
    bm.free()
    for m in mats:
        out.materials.append(m)
    for o in new:
        D.objects.remove(o)
    return out


def stamp(mesh, x, y, z, s=1.0, turn=0.0, tall=1.0, index=0):
    o = D.objects.new(mesh.name, mesh)
    NS["sc"].collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = (x, y, z), (0, 0, turn), (s, s, s * tall)
    o.pass_index = index
    return o


# ---- trees
def pine():
    cyl(0.07, 0.3, 0, mat("bark", "#6b4630"))
    for i, (r, h, z) in enumerate(((0.42, 0.55, 0.22), (0.34, 0.5, 0.52), (0.24, 0.46, 0.82))):
        cyl(r, h, z, mat("pine%d" % (i % 2), ("#2f6b4a", "#3b7d52")[i % 2], 0.9, mottle=0.35), r2=0.02, n=14)


def leafy(name, cols, r=0.34, trunk=0.35, flat=0.8):
    def build():
        rnd = random.Random(name)
        cyl(0.06, trunk + 0.1, 0, mat("bark", "#6b4630"), n=10)
        for i in range(9):
            a, d = rnd.uniform(0, math.tau), rnd.uniform(0, r * 0.75)
            ball((d * math.cos(a), d * math.sin(a), trunk + r * 0.6 + rnd.uniform(-0.3, 0.55) * r), r * rnd.uniform(0.45, 0.7), mat("lf-" + name + str(i % len(cols)), cols[i % len(cols)], 0.95, mottle=0.3), flat, 2)
    build.__name__ = name
    return made(build)


def bonsai(name, cols):
    """A tree in flat layers, as the Inkwell Gardens'."""
    def build():
        rnd = random.Random(name)
        bark = mat("bark-ink", "#3a2b4d")
        tube([(0, 0, 0), (0.05, 0, 0.25), (-0.04, 0, 0.5), (0.05, 0, 0.85)], 0.05, bark)
        for i, (x, z, r) in enumerate(((-0.28, 0.55, 0.3), (0.3, 0.68, 0.32), (0.0, 0.95, 0.38), (0.05, 0.62, 0.26))):
            tube([(0, 0, z - 0.2), (x, 0, z)], 0.025, bark)
            for k in range(5):
                ball((x + rnd.uniform(-0.6, 0.6) * r, rnd.uniform(-0.6, 0.6) * r, z + rnd.uniform(0, 0.08)), r * rnd.uniform(0.5, 0.75), mat("lf-" + name + str((i + k) % len(cols)), cols[(i + k) % len(cols)], 0.95, mottle=0.3), 0.42, 2)
    build.__name__ = name
    return made(build)


# ---- houses
def windows(w, d, h, lit, rows=1, cols=2):
    for r in range(rows):
        for c in range(cols):
            x = (c + 0.5) / cols * w - w / 2
            box((x, -d / 2 - 0.005, h * (r + 0.55) / rows), (w / cols * 0.42, 0.03, h / rows * 0.42), lit)


def cottage(name, wall, roof, lit, w=0.62, d=0.5, h=0.34, chimney=True, barrelled=False):
    def build():
        mw, mr = mat("w-" + wall, wall), mat("r-" + roof, roof, 0.7)
        box((0, 0, h / 2), (w, d, h), mw)
        (barrel if barrelled else gable)(w, d, h * (0.6 if barrelled else 0.95), h, mr)
        windows(w, d, h, lit, 1, 3)
        box((0, -d / 2 - 0.01, h * 0.28), (w * 0.17, 0.04, h * 0.56), mat("door", "#6a4028"))
        if chimney:
            box((w * 0.28, d * 0.14, h * 1.75), (0.09, 0.09, h * 0.8), mat("brick", "#8d5a4a"))
    build.__name__ = name
    return made(build)
