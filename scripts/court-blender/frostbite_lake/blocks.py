"""Blocks of glacier ice and slate: broken along flat faces, each from a few
points, so that no two are alike."""
import bmesh
import bpy
import courtkit  # noqa: F401
import numpy as np

from game_view import UP, place

from . import palette as P
from . import skins


def block(name, x0, x1, y0, y1, up, material, seed=1, lean=0.0, peak=0.35, sides=7, waist=0.94):
    """A broken block on a rectangle of ground (px), which it reaches on all
    four sides, `up` drawn px high. `lean`: how far its top stands to one side
    (of its half width); `peak`: how wide its top still is (of its foot)."""
    r = np.random.default_rng(seed)
    rings = []
    turn = r.uniform(0, 6.28)
    for high, wide in ((0.0, 1.0), (0.30, 1.0), (0.66, waist * (0.55 + 0.45 * peak) + 0.12), (1.0, peak)):
        a = turn + (np.arange(sides) + r.uniform(-0.28, 0.28, sides)) / sides * 6.2832
        flat = lambda v: np.sign(v) * np.abs(v) ** 0.72
        ring = np.stack([flat(np.cos(a)), flat(np.sin(a))], -1) * wide * r.uniform(0.74, 1.0, sides)[:, None]
        ring[:, 0] += lean * high ** 1.4
        drop = r.uniform(0, 0.34, sides) * (high > 0.9) + r.uniform(-0.07, 0.07, sides) * (0 < high < 0.9)
        rings.append(np.column_stack([ring, high - drop]))
    p = np.vstack(rings)
    # However it broke, its foot fills the rectangle and nothing leaves it.
    for axis, (lo, hi) in enumerate(((x0, x1), (y0, y1))):
        v = p[:, axis]
        p[:, axis] = lo + (v - v.min()) / np.ptp(v) * (hi - lo)
    p[:, 2] = p[:, 2] / p[:, 2].max() * up
    bm = bmesh.new()
    for x, y, z in p:
        bm.verts.new([float(v) for v in place(x, y, max(z, 0))])
    hull = bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.delete(bm, geom=[v for v in hull["geom_interior"] if isinstance(v, bmesh.types.BMVert)], context="VERTS")
    bmesh.ops.dissolve_limit(bm, angle_limit=0.16, verts=bm.verts, edges=bm.edges)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.007, segments=1, affect="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    # Each face it broke along has a tone of its own.
    tone = me.attributes.new("tone", "FLOAT", "FACE")
    tone.data.foreach_set("value", [float(np.modf(abs(np.sin(round(f.normal.x, 1) * 91.7 + round(f.normal.z, 1) * 47.3 + seed)) * 437.5)[0]) for f in me.polygons])
    me.materials.append(material)
    return me


def ice(name, *where, **how):
    return block(name, *where, skins.glacier(), **how)


def slate(name, *where, **how):
    return block(name, *where, skins.skin(P.SLATE, P.SLATE_DARK, grain=12, bump=0.5, worn=0.5, mottle=0.16, crease=0.45), **{"waist": 1.0, "peak": 0.55, "sides": 8, **how})
