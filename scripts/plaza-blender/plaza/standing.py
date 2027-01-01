"""Puts a thing on the ground."""
import plazakit  # noqa: F401
import kit
from kinds import THING

from .cutting import above


def on_the_ground(mesh, back=0.0, across=0.0):
    """Stands a mesh `across` and `back` (Blender units) of the sprite's
    anchor: a thing's near side, not its middle, is on the foot line, where
    the game's boxes end."""
    return kit.stand(above(mesh, 0.0), (across, back, 0), index=THING)
