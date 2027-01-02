"""The storm's tall bank, behind the others (hearthhollow-storm-back)."""
from . import storm


def build(camera, look_only=False):
    return storm.build(camera, banks=(0,))
