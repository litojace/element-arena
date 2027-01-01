"""The stone itself. It is Terradon's coat, so its shape is Terradon's, sat
down and looking left: a round head's dome over a wide seat, the top a little
left of its middle, a shoulder behind where the shell is. Its crystal shows as
a dull nub on that shoulder."""
import bmesh
import trailkit  # noqa: F401
import kit
import model
from kinds import THING
from mathutils import Vector, noise

from .views import AWAY, MIDDLE


def material():
    return kit.painted("mossy-stone", "#e0cda4", second="#bba685", moss="#8a9a4c", mottle=0.22, grain=11, bump=0.75, worn=0.25, vary=0)


# Half its width, its depth and its height, and how full its sides are (2 is
# a ball's dome; more stands up straighter before it turns over).
HALF, DEEP, HIGH, FULL = 0.535, 0.50, 0.785, 2.5
# A few blows of the weather: each cuts a flat face (the way it looks, and
# how far out from the middle of the stone it lies).
FACES = [((-0.62, -0.62, 0.48), 0.585), ((0.55, -0.72, 0.42), 0.600), ((0.02, -0.80, 0.60), 0.640), ((-0.90, -0.10, 0.42), 0.620),
         ((0.80, -0.25, 0.55), 0.640), ((-0.35, -0.30, 0.89), 0.745), ((0.45, -0.20, 0.87), 0.725)]


def shaped(mesh):
    """A ball drawn out into a dome, its top a little left of its middle, then
    worn, and cut level where it meets the ground. Pressing what lies under the
    ground up onto it would leave a thin skirt round the foot."""
    for v in mesh.vertices:
        way = v.co.normalized()
        side = (abs(way.x / HALF) ** FULL + abs(way.y / DEEP) ** FULL + abs(way.z / HIGH) ** FULL) ** (-1 / FULL)
        c = way * side
        for to, off in FACES:
            to = Vector(to).normalized()
            over = c.dot(to) - off
            if over > 0:
                c -= to * over * 0.8
        c += way * (0.035 * noise.fractal(way * 2.2 + Vector((4, 1, 7)), 1.0, 2.0, 3) + 0.010 * noise.noise(way * 9))
        c.x -= 0.05 * max(0.0, c.z)
        v.co = c
    on_the_ground(mesh)
    return mesh


def on_the_ground(mesh):
    """Cuts away all of a mesh that lies under the ground."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    every = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=every, plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(mesh)
    bm.free()


def nubs(s, at):
    """The crystals on its back, under the stone: blunt, grown over."""
    for dx, r, h, lean in ((0, 0.056, 0.155, 0.16), (0.078, 0.042, 0.12, 0.34)):
        s.crystal((at[0] + dx, at[1], at[2]), r, h, (0.05, lean, 0.4))


def build(camera, look_only=False):
    x0, y0 = camera.spot(MIDDLE, AWAY)
    s = kit.Shape("sleeping-stone", 9)
    s.use(material())
    s.ball((0, 0, 0), 1, (1, 1, 1), 6)
    kit.stand(shaped(s.mesh()), (x0, y0, 0), index=THING)
    c = kit.Shape("sleeping-crystal", 2)
    c.use(kit.painted("dull-crystal", "#b9c0ba", second="#93a3a8", moss="#8a9a4c", mossy=0.7, mottle=0.2, grain=16, bump=0.5, worn=0.45, vary=0))
    nubs(c, (0.262, -0.15, 0.535))
    kit.stand(c.mesh(), (x0, y0, 0), index=THING)
    model.sun()
    model.sky()
    return camera
