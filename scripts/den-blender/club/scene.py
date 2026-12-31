"""The whole room in one scene, its things kept by the picture they belong to.
MOVING ones are in a picture alone: they lay no shade in another's."""
import comickit  # noqa: F401
import bpy

from . import furniture, light, on_the_wall, outdoors, rug, shell, soft, window


STILL = ("room", "window")


def _kept(build):
    before = set(bpy.data.objects)
    build()
    return [o for o in set(bpy.data.objects) - before if o.type == "MESH"]


def build():
    """Every thing, by the picture it belongs to."""
    things = {"room": [], "window": _kept(window.build), "curtain-left": _kept(lambda: soft.curtain(False)), "curtain-right": _kept(lambda: soft.curtain(True)),
              "cloud": _kept(soft.cloud), "leaves": _kept(furniture.leaves)}
    for build_ in (shell.build, rug.build, outdoors.build, on_the_wall.build, furniture.build, soft.cord):
        things["room"] += _kept(build_)
    for name, colour in soft.FLAGS.items():
        things["flag-" + name] = _kept(lambda: soft.flag(colour))
    light.morning()
    soft.in_the_sun()
    return things
