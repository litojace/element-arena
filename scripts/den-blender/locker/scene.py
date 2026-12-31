"""The whole room in one scene, its things kept by the picture they belong to."""
import comickit  # noqa: F401
import keeping

from . import furniture, light, lockers, on_the_wall, shell

STILL = ("room",)


def build():
    """Every thing, by the picture it belongs to."""
    things = {"room": keeping.kept(shell.build, lockers.build, on_the_wall.build, furniture.build),
              "door": keeping.kept(lockers.door), "jersey": keeping.kept(lockers.jersey)}
    light.lamps_on()
    return things
