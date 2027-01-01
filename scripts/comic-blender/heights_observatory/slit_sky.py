"""High evening sky thick with stars, the moon close (heights-slit-sky)."""
from heights_hours import EVENING
from heights_sky.moon import hang

MOON = (1012, 172, 62)


def build(camera, look_only=False):
    hang(camera, *MOON)
    EVENING.light()
    return camera
