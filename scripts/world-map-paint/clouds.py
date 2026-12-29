"""Cotton clouds: what drifts over the map, and the puffs over a closed land."""
import random

import bpy
import bmesh
from mathutils import Matrix

import kit

D = bpy.data


def cloud_mesh(w, h, seed):
    """Balls heaped on a flat foot along `w`, melted into one soft body."""
    r = random.Random(seed)
    bm = bmesh.new()
    n = max(6, round(w / h * 6))
    for i in range(n):
        q = -1 + 2 * i / (n - 1)
        tall = (1 - 0.6 * abs(q) ** 1.8) * r.uniform(0.55, 1.0)
        for k in range(5):
            rad = h * (0.13 + 0.30 * tall * r.uniform(0.6, 1.0)) * (1 - 0.08 * k)
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rad, matrix=Matrix.Translation(
                (q * w * 0.8, r.uniform(-0.42, 0.42) * h * (1 - k / 6), rad * 0.4 + h * tall * 0.62 * k / 4)))
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, -0.05 * h), plane_no=(0, 0, -1), clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    o = kit.NS["link"](bm)
    m = o.modifiers.new("r", "REMESH")
    m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", 0.05, True
    s = o.modifiers.new("s", "SMOOTH")
    s.iterations, s.factor = 5, 0.5
    tx = D.textures.new("c", "CLOUDS")
    tx.noise_scale, tx.noise_depth = 0.35 * h + 0.1, 3
    d = o.modifiers.new("d", "DISPLACE")
    d.texture, d.strength, d.mid_level = tx, h * 0.22, 0.4
    e = o.modifiers.new("e", "SMOOTH")
    e.iterations, e.factor = 2, 0.5
    dg = bpy.context.evaluated_depsgraph_get()
    out = D.meshes.new_from_object(o.evaluated_get(dg))
    D.objects.remove(o)
    out.materials.clear()
    out.materials.append(kit.mat("cloud", "#fff8f4", 1.0, emit=0.10, ec="#ffe9d0", mottle=0.03))
    return out
