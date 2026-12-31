"""The whole room in one scene, its things kept by the picture they belong to."""
import comickit  # noqa: F401
import keeping
from lights import evenly

from . import furniture, on_the_wall, shell, trunk, window

STILL = ("room",)


def build():
    """Every thing, by the picture it belongs to."""
    things = {"room": keeping.kept(shell.build, trunk.build, window.build, on_the_wall.build, furniture.build),
              "leaves": keeping.kept(trunk.leaves)}
    evenly("#fff4e2")
    return things
