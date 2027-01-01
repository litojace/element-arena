"""The whole roof in one scene, its things kept by the picture they belong to.
What moves is in a picture alone: it lays no shade in another's."""
import comickit  # noqa: F401
import keeping

from . import city, deck, furniture, hut, light, neighbours, plants

STILL = ("roof",)


def build():
    """Every thing, by the picture it belongs to."""
    things = {name: keeping.kept(lambda: neighbours.lit_sign(name)) for name in ("bolt", "neon-cat")}
    for name, make in (("fan", hut.fan), ("balloon", furniture.balloon), ("tomatoes", plants.tomatoes), ("monstera", plants.pilea)):
        things[name] = keeping.kept(make)
    things["roof"] = keeping.kept(*(part.build for part in (city, neighbours, deck, hut, furniture, plants)))
    light.night()
    return things
