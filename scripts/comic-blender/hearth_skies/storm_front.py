"""The storm's two nearer banks (hearthhollow-storm-front)."""
from . import storm


def build(camera, look_only=False):
    return storm.build(camera, banks=(1, 2))
