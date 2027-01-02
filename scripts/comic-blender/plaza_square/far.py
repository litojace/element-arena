"""The evening sky over the hills (fountain-sky)."""
from plaza_hours import EVENING

from . import hills


def build(camera, look_only=False):
    small = hills.stand()
    EVENING.light()
    return small
