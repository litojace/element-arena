"""The whole room in one scene, its things kept by the picture they belong to.
What moves is in a picture alone: it lays no shade in another's, and the
fire's light is the Lobby's own, for it flickers."""
import comickit  # noqa: F401
import keeping
import lights
import rugs
from pictures import places

from . import fireplace, furniture, on_the_wall, outdoors, shell, window

STILL = ("room", "window")
# The braided rug, from the rim in: how many braids of each colour.
BANDS = (("#a93240", 2), ("#dcc8a0", 3), ("#cf9a45", 3), ("#a93240", 2), ("#dccaa2", 5), ("#6f9c74", 2), ("#dfcfab", 99))


def rug():
    rugs.braided(places("cabin")["rug"], BANDS, "#6f2c33")


def build():
    """Every thing, by the picture it belongs to."""
    things = {"window": keeping.kept(window.build), "logs": keeping.kept(fireplace.logs), "cat": keeping.kept(furniture.cat)}
    for k in range(len(fireplace.FLAMES)):
        things[f"flame-{k}"] = keeping.kept(lambda: fireplace.flames(k))
    for name in on_the_wall.KNITTED:
        things["mitten-" + name] = keeping.kept(lambda: on_the_wall.mitten(name))
    things["room"] = keeping.kept(shell.build, rug, outdoors.build, fireplace.build, on_the_wall.build, furniture.build)
    lights.evenly("#ffe9cc")
    return things
