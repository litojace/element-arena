"""The whole hall in one scene, its things kept by the picture they belong to.
What moves is in a picture alone: it lays no shade in another's."""
import comickit  # noqa: F401
import daylight
import keeping

from . import alcove, furniture, garden, hanging, shell

STILL = ("room",)


def build():
    """Every thing, by the picture it belongs to."""
    things = {name: keeping.kept(getattr(hanging, name)) for name in ("lantern", "chime")}
    for name in ("petal", "petal-pale"):
        things[name] = keeping.kept(lambda: hanging.petal(name))
    things["room"] = keeping.kept(shell.build, garden.build, alcove.build, hanging.hooks, furniture.build)
    daylight.through_the_window("#fff1d2", "#fff3e4", "#efe4d2", "#efecea", bright=1.25)
    return things
