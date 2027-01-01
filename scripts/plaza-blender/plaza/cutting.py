"""Cuts a mesh off level: a sprite has no ground to hide what is sunk in it,
and a tree is two pictures."""
import plazakit  # noqa: F401
import bmesh


def above(mesh, z):
    """What of it is over height z (its own units)."""
    return _cut(mesh, z, clear_inner=True)


def below(mesh, z):
    return _cut(mesh, z, clear_outer=True)


def _cut(mesh, z, **which):
    b = bmesh.new()
    b.from_mesh(mesh)
    bmesh.ops.bisect_plane(b, geom=[*b.verts, *b.edges, *b.faces], plane_co=(0, 0, z), plane_no=(0, 0, 1), **which)
    b.to_mesh(mesh)
    b.free()
    return mesh
