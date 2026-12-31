"""The whole room in one scene, its things kept by the picture they belong to.
MOVING ones are in a picture alone: they lay no shade in another's."""
import comickit  # noqa: F401
import keeping

from . import furniture, light, on_the_wall, outdoors, rug, shell, soft, window

STILL = ("room", "window")


def build():
    """Every thing, by the picture it belongs to."""
    things = {"window": keeping.kept(window.build), "curtain-left": keeping.kept(lambda: soft.curtain(False)), "curtain-right": keeping.kept(lambda: soft.curtain(True)),
              "cloud": keeping.kept(soft.cloud), "leaves": keeping.kept(furniture.leaves)}
    things["room"] = keeping.kept(shell.build, rug.build, outdoors.build, on_the_wall.build, furniture.build, soft.cord)
    for name, colour in soft.FLAGS.items():
        things["flag-" + name] = keeping.kept(lambda: soft.flag(colour))
    light.morning()
    soft.in_the_sun()
    return things
