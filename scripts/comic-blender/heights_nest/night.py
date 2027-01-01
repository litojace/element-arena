"""The Nest at night, its lamps lit (heights-nest)."""
from heights_hours import NIGHT

from .whole import build as nest


def build(camera, look_only=False):
    return nest(camera, NIGHT, True, "#8f86d6")
