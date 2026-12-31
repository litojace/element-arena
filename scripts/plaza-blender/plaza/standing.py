"""Puts a thing on the ground. A sprite has no ground to hide what is sunk in
it, so whatever lies under the grass is cut away."""
import plazakit  # noqa: F401
import bmesh
import kit
from kinds import THING


def on_the_ground(mesh, back=0.0, across=0.0):
    """Stands a mesh `across` and `back` (Blender units) of the sprite's
    anchor: a thing's near side, not its middle, is on the foot line, where
    the game's boxes end."""
    b = bmesh.new()
    b.from_mesh(mesh)
    bmesh.ops.bisect_plane(b, geom=[*b.verts, *b.edges, *b.faces], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)
    b.to_mesh(mesh)
    b.free()
    return kit.stand(mesh, (across, back, 0), index=THING)
