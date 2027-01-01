"""The near side of that hammock, over whoever lies in it (shade-dusk-hammock)."""
from . import evening, hammock


def build(camera, look_only=False):
    hammock.stand(*evening.MINE, evening.COLOURS, "near")
    evening.light()
    return camera
