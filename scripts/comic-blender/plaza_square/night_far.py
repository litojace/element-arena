"""The same by night, under a crescent moon (plaza-night-sky)."""
from plaza_hours import NIGHT

from . import hills


def build(camera, look_only=False):
    small = hills.stand(hills.MOON)
    NIGHT.light()
    return small
