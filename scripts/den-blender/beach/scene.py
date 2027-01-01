"""The whole hut in one scene, its things kept by the picture they belong to.
What moves is in a picture alone: it lays no shade in another's."""
import comickit  # noqa: F401
import daylight
import keeping

from . import furniture, on_the_wall, sea, shell, window

STILL = ("room", "isle", "sill")


def build():
    """Every thing, by the picture it belongs to."""
    things = {"isle": keeping.kept(sea.isle), "crown": keeping.kept(sea.palm_crown), "boat": keeping.kept(sea.boat), "cloud": keeping.kept(sea.cloud),
              "sill": keeping.kept(window.finds), "tuft": keeping.kept(window.tuft), "ring": keeping.kept(on_the_wall.ring),
              "flame": keeping.kept(furniture.flame), "crab": keeping.kept(furniture.crab)}
    for i in range(len(on_the_wall.CHIMES)):
        things[f"chime-{i}"] = keeping.kept(lambda: on_the_wall.chime(i))
    things["room"] = keeping.kept(shell.build, sea.build, window.build, on_the_wall.build, furniture.build)
    daylight.through_the_window("#fff1d2", "#fff3e4", "#efe4d2", "#efecea", energy=9.0)  # the sand is pale: a full sun burns it white
    return things
