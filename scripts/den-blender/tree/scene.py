"""The whole room in one scene, its things kept by the picture they belong to.
What moves is in a picture alone: it lays no shade in another's."""
import comickit  # noqa: F401
import daylight
import keeping

from . import furniture, on_the_wall, shell, trunk, window

STILL = ("room", "window")


def build():
    """Every thing, by the picture it belongs to."""
    things = {"window": keeping.kept(window.build), "cloud": keeping.kept(window.cloud), "ivy": keeping.kept(on_the_wall.ivy), "vines": keeping.kept(on_the_wall.vines)}
    for name in trunk.LEAVES:
        things["leaves-" + name] = keeping.kept(lambda: trunk.leaves(name))
    things["room"] = keeping.kept(shell.build, window.outdoors, trunk.build, on_the_wall.build, furniture.build)
    daylight.through_the_window("#fff1d2", "#fff2e0", "#f0e2cc", "#efeade", energy=26.0, bright=1.35)
    return things
