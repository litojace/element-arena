"""The Nest at sunrise, its lamps out (heights-nest-dawn)."""
from heights_hours import SUNRISE

from .whole import build as nest


def build(camera, look_only=False):
    return nest(camera, SUNRISE, False)
