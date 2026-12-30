"""Meshes: from a distance shape to clean quads, and the small parts made by hand."""
from dataclasses import dataclass, field

import bpy
import numpy as np
from skimage.measure import marching_cubes

from . import sdf


@dataclass
class Part:
    """One named piece of a model. `loc` is a free (u, v, w) the painter reads."""

    name: str
    V: np.ndarray
    F: list
    N: np.ndarray
    loc: np.ndarray
    shape: object = None  # the distance function it was cut from, if any
    data: dict = field(default_factory=dict)


def bare_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _object(name, V, F):
    m = bpy.data.meshes.new(name)
    m.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F])
    m.update()
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def only(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


# QuadriFlow calls any edge under 0.0001 broken and refuses the whole skin: it is given everything this much bigger.
BIG = 100


def sculpt(name, f, lo, hi, faces, step=0.01, mirror=False, feel=2e-3, lens=None):
    """A distance shape as an even mesh of quads lying exactly on its surface. feel: how wide a
    patch its normals are taken over; wider: calmer light over small dents. lens: where its mesh is finer (kit/lens.py)."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    axes = [np.arange(a, b + step, step) for a, b in zip(lo, hi)]
    n = [len(a) for a in axes]
    grid = np.empty(n)
    yz = np.stack(np.meshgrid(axes[1], axes[2], indexing="ij"), -1).reshape(-1, 2)
    for i, x in enumerate(axes[0]):
        P = np.column_stack([np.full(len(yz), x), yz])
        grid[i] = f(P).reshape(n[1], n[2])
    for side in (0, -1):  # closed where the box cuts it: QuadriFlow runs wild on an open skin
        grid[side], grid[:, side], grid[:, :, side] = step, step, step
    V, F, _, _ = marching_cubes(grid, 0.0, spacing=(step,) * 3)
    V = V + lo if lens is None else lens.enlarge(V + lo)
    for coarser in (1.0, 1.15, 1.33, 1.5, 1.7):
        # Should it still refuse a skin, another voxel size may get through.
        o = _object(name, V * BIG, F[:, ::-1])
        only(o)
        o.data.remesh_voxel_size = step * coarser * BIG
        bpy.ops.object.voxel_remesh()
        bpy.ops.object.quadriflow_remesh(
            target_faces=faces, use_mesh_symmetry=mirror, use_preserve_sharp=False, seed=3
        )
        if len(o.data.polygons) < faces * 2:
            break
        bpy.data.objects.remove(o, do_unlink=True)
    else:
        raise RuntimeError(f"sculpt {name}: QuadriFlow refused every voxel size from {step}")
    m = o.data
    V = np.array([v.co[:] for v in m.vertices]) / BIG
    F = [list(p.vertices) for p in m.polygons]
    bpy.data.objects.remove(o, do_unlink=True)
    V = sdf.snap(f, V if lens is None else lens.shrink(V), 5)
    N = sdf.normals(f, V, feel)
    F = _facing(V, F, N)
    return Part(name, V, F, N, V.copy(), f)


def _facing(V, F, N):
    """Faces turned so they look the way their normals do."""
    out = []
    for q in F:
        a, b, c = V[q[0]], V[q[1]], V[q[2]]
        out.append(q if np.cross(b - a, c - a) @ N[q].mean(axis=0) >= 0 else q[::-1])
    return out


def smooth_normals(V, F):
    N = np.zeros_like(V)
    for q in F:
        P = V[q]
        n = np.zeros(3)
        for i in range(1, len(q) - 1):
            n += np.cross(P[i] - P[0], P[i + 1] - P[0])
        N[q] += n
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)


def grid(name, V, rows, cols, wrap_u=False, wrap_v=False, loc=None, flip=False):
    """rows x cols points joined into a sheet; wrap joins its last row or column to the first."""
    F = []
    for i in range(rows if wrap_u else rows - 1):
        for j in range(cols if wrap_v else cols - 1):
            q = [
                i * cols + j,
                i * cols + (j + 1) % cols,
                ((i + 1) % rows) * cols + (j + 1) % cols,
                ((i + 1) % rows) * cols + j,
            ]
            F.append(q[::-1] if flip else q)
    N = smooth_normals(V, F)
    return Part(name, V, F, N, V.copy() if loc is None else loc)


def lathe(name, profile, seg, frame, squash=(1, 1), cap=False):
    """profile [(radius, height)] turned round frame's third axis. frame = (origin, X, Y, Z)."""
    o, X, Y, Z = frame
    prof = np.asarray(profile, float)
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    V, loc = [], []
    for k, (r, h) in enumerate(prof):
        for t in a:
            V.append(o + X * r * np.cos(t) * squash[0] + Y * r * np.sin(t) * squash[1] + Z * h)
            loc.append((r * np.cos(t), r * np.sin(t), k / (len(prof) - 1)))
    part = grid(name, np.array(V), len(prof), seg, wrap_v=True, loc=np.array(loc))
    if cap:
        part.F.append([(len(prof) - 1) * seg + j for j in range(seg)])
    return part


def slab(name, outline, frame, thick, bevel, bow=None, rings=2):
    """A flat outline [(u, v)] given thickness and a rounded edge, both faces filled."""
    o, X, Y, Z = frame
    P = np.asarray(outline, float)
    if _area(P) < 0:
        P = P[::-1]
    n = len(P)
    lift = bow or (lambda u, v: 0.0)
    inset = _inset(P, bevel)
    steps = [(inset, thick / 2)]
    for i in range(1, rings):
        t = np.pi / 2 * i / rings
        steps.append((inset + (P - inset) * np.sin(t), thick / 2 * np.cos(t) ** 0.6))
    steps.append((P, 0.0))
    steps += [(p, -h) for p, h in reversed(steps[:-1])]
    V, loc = [], []
    for ring, h in steps:
        for u, v in ring:
            V.append(o + X * u + Y * v + Z * (h + lift(u, v)))
            loc.append((u, v, h / thick))
    rows = len(steps)
    F = []
    for i in range(rows - 1):
        for j in range(n):
            k = (j + 1) % n
            F.append([i * n + j, (i + 1) * n + j, (i + 1) * n + k, i * n + k])
    tris = _fill(inset)
    F += [list(t) for t in tris]
    base = (rows - 1) * n
    F += [[base + t[0], base + t[2], base + t[1]] for t in tris]
    V = np.array(V)
    return Part(name, V, F, smooth_normals(V, F), np.array(loc))


def _area(P):
    x, y = P[:, 0], P[:, 1]
    return 0.5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)


def _inset(P, d):
    a = P - np.roll(P, 1, axis=0)
    b = np.roll(P, -1, axis=0) - P
    a /= np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
    b /= np.maximum(np.linalg.norm(b, axis=1, keepdims=True), 1e-9)
    na, nb = np.column_stack([-a[:, 1], a[:, 0]]), np.column_stack([-b[:, 1], b[:, 0]])
    m = na + nb
    return P + m * d / np.maximum(np.sum(m * na, axis=1, keepdims=True), 0.35)


def _fill(P):
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector

    return tessellate_polygon([[Vector((u, v, 0)) for u, v in P]]) and [
        t if _area(P[list(t)]) > 0 else (t[0], t[2], t[1])
        for t in tessellate_polygon([[Vector((u, v, 0)) for u, v in P]])
    ]


def smooth_line(points, per=8, closed=True):
    """A Catmull-Rom curve through the points."""
    P = np.asarray(points, float)
    n = len(P)
    out = []
    for i in range(n if closed else n - 1):
        idx = [(i - 1), i, i + 1, i + 2]
        a, b, c, d = (P[k % n] if closed else P[min(max(k, 0), n - 1)] for k in idx)
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(
                0.5
                * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
            )
    if not closed:
        out.append(P[-1])
    return np.array(out)


@dataclass
class Model:
    """Several parts as one mesh, with one UV layout."""

    parts: list
    V: np.ndarray = None
    N: np.ndarray = None
    loc: np.ndarray = None
    pid: np.ndarray = None  # which part each vertex is from
    F: list = None
    uv: np.ndarray = None  # one per face corner, faces in order
    ob: object = None


def assemble(name, parts, margin=0.004, scales=None, angle=66):
    """The parts joined and unwrapped. scales gives a part more or less texture than its size."""
    m = Model(parts)
    m.V = np.concatenate([p.V for p in parts])
    m.N = np.concatenate([p.N for p in parts])
    m.loc = np.concatenate([p.loc for p in parts])
    m.pid = np.concatenate([np.full(len(p.V), i) for i, p in enumerate(parts)])
    F, at = [], 0
    for p in parts:
        F += [[i + at for i in q] for q in p.F]
        at += len(p.V)
    m.F = F
    m.ob = _object(name, m.V, F)
    m.ob.data.uv_layers.new(name="UVMap")
    # A wide angle makes few, large islands; one that folds over itself would
    # paint one place with another's colours, so it is cut finer until none does.
    for limit in (angle, angle * 0.8, angle * 0.62, angle * 0.48):
        _unwrap(m, limit, margin, scales)
        folded = _folded(m)
        if not folded:
            return m
    print(f"[mesh] {name}: {folded} texels are still painted twice")
    return m


def _unwrap(m, angle, margin, scales):
    o = m.ob
    only(o)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=np.radians(angle), island_margin=0.0, area_weight=0.6, scale_to_bounds=False
    )
    _own_uv(m)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale()
    if scales:
        bpy.ops.object.mode_set(mode="OBJECT")
        uv = o.data.uv_layers[0].data
        for poly in o.data.polygons:
            s = scales.get(m.parts[m.pid[poly.vertices[0]]].name, 1)
            if s != 1:
                for li in poly.loop_indices:
                    uv[li].uv = uv[li].uv * s
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    flat = np.empty(len(o.data.loops) * 2, dtype=np.float32)
    o.data.uv_layers[0].data.foreach_get("uv", flat)
    m.uv = flat.reshape(-1, 2).astype(float)


def _own_uv(m):
    """Parts that know how they unroll (data["uv"], a pair for each vertex) are left as they say."""
    own = {i: p.data["uv"] for i, p in enumerate(m.parts) if "uv" in p.data}
    if not own:
        return
    first = np.searchsorted(m.pid, np.arange(len(m.parts)))
    bpy.ops.object.mode_set(mode="OBJECT")
    uv = m.ob.data.uv_layers[0].data
    for poly in m.ob.data.polygons:
        part = m.pid[poly.vertices[0]]
        if part in own:
            for li, v in zip(poly.loop_indices, poly.vertices):
                uv[li].uv = own[part][v - first[part]]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")


def _folded(m, size=768):
    """How many texels two triangles both claim, well inside each."""
    taken = np.full((size, size), False)
    twice, at = 0, 0
    for q in m.F:
        U = m.uv[at : at + len(q)] * size
        at += len(q)
        for i in range(1, len(q) - 1):
            a, b, c = U[[0, i, i + 1]]
            d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            lo, hi = np.floor(np.min([a, b, c], 0)).astype(int), np.ceil(np.max([a, b, c], 0)).astype(int)
            if abs(d) < 1e-9 or (hi <= lo).any():
                continue
            x, y = np.meshgrid(np.arange(lo[0], hi[0]) + 0.5, np.arange(lo[1], hi[1]) + 0.5)
            w1 = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d
            w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
            inside = (w1 > 0.02) & (w2 > 0.02) & (w1 + w2 < 0.98)
            yy, xx = y[inside].astype(int), x[inside].astype(int)
            twice += int(taken[yy, xx].sum())
            taken[yy, xx] = True
    return twice
