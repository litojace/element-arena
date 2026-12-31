"""The same Nest seen from the town: built where it is, then set small and far
away over the clouds."""
import trailkit  # noqa: F401
import bpy
import kit
from heights.props import crystals
from kinds import THING
from mathutils import Euler, Matrix, Vector
from teahouse_row.lamps import burn

from . import bed, deck, rail

LEAN = 0.17  # toward us, so that its floor and stairs show as they do from near

BIGGER = 1.6  # the bed on it: its crescent and pillows are what tells the Nest from far off


def stand(at, k, lit=False):
    """Its deck's middle `at`, `k` the size. Lit, its lamps glow and the bed
    shows in their light."""
    before = set(bpy.data.objects)
    deck.stand(way_up=False)
    rail.stand(lit, shine_out=False)
    small = set(bpy.data.objects)
    bed.make(lit)
    for o in set(bpy.data.objects) - small:
        o.matrix_basis = Matrix.LocRotScale((0, bed.Y * (1 - BIGGER), 0), None, (BIGGER,) * 3) @ o.matrix_basis
    kit.stand(crystals(3), (1.0, -1.75, -0.62), 0.55, 0, THING)
    where = Matrix.LocRotScale(at, Euler((LEAN, 0, 0)), (k, k, k))
    for o in set(bpy.data.objects) - before:
        o.matrix_world = where @ o.matrix_basis
    if lit:
        burn(where @ Vector((-0.9, -1.7, 1.7)), 170 * k * k, 0.3 * k)  # what they throw on the pillows
