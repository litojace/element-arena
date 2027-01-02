"""A pond dug where the square's kerb runs: what of the stones lies in it goes
down under the water, along the pond's own edge."""
import bmesh
import numpy as np
from noise import smooth

DEEP = 0.16
FINE = 0.03      # how long an edge may still be that crosses the bank


def _lies(bm, to, hollow):
    at = np.array([tuple(to @ v.co) for v in bm.verts])
    return hollow(at[:, 0], at[:, 1])


def into(things, hollow):
    """`hollow(x, y)`: how far each point lies outside the pond, less than 0 in it."""
    for o in things:
        to, bm = o.matrix_basis.copy(), bmesh.new()
        bm.from_mesh(o.data)
        for _ in range(5):
            bm.verts.index_update()
            lies = _lies(bm, to, hollow)
            long = [e for e in bm.edges if min(lies[v.index] for v in e.verts) < 0.03 and max(lies[v.index] for v in e.verts) > -0.08
                    and (to.to_3x3() @ (e.verts[0].co - e.verts[1].co)).length > FINE]
            if not long:
                break
            bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
        down = DEEP * smooth(0.02, -0.03, _lies(bm, to, hollow)) / to.to_scale().z
        for v, d in zip(bm.verts, down):
            v.co.z -= float(d)
        bm.to_mesh(o.data)
        bm.free()
