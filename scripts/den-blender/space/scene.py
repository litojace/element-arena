"""The whole deck in one scene, its things kept by the picture they belong to.
What moves is in a picture alone: it lays no shade in another's."""
import comickit  # noqa: F401
import keeping

from . import console, deck, furniture, hull, light, on_the_wall, outside, ports, robots

STILL = ("deck",)


def build():
    """Every thing, by the picture it belongs to."""
    things = {name: keeping.kept(make) for name, make in (
        ("world", outside.world), ("clouds", outside.clouds), ("ringed", outside.ringed), ("moon", outside.moon),
        ("robot", robots.hoverer), ("robot-arm", robots.arm), ("bot", robots.cleaner))}
    things["deck"] = keeping.kept(*(part.build for part in (hull, ports, outside, deck, console, on_the_wall, furniture)))
    light.lamps_on()
    return things
