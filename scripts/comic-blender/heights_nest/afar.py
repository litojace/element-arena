"""The same Nest seen from the town: built where it is, then set small and far
away over the clouds."""
import trailkit  # noqa: F401
import bpy
import kit
from heights.props import crystals
from kinds import THING
from mathutils import Euler, Matrix

from . import bed, deck, rail

LEAN = 0.17  # toward us, so that its floor and stairs show as they do from near


def stand(at, k, lit=False):
    """Its deck's middle `at`, `k` the size. Its lamps glow; from so far off
    they light nothing but themselves."""
    before = set(bpy.data.objects)
    deck.stand(way_up=False)
    rail.stand(lit, shine_out=False)
    bed.make(lit)
    kit.stand(crystals(3), (1.0, -1.75, -0.62), 0.55, 0, THING)
    where = Matrix.LocRotScale(at, Euler((LEAN, 0, 0)), (k, k, k))
    for o in set(bpy.data.objects) - before:
        o.matrix_world = where @ o.matrix_basis
