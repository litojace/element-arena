"""The sheep cloud that turns over in its sleep, alone (heights-sheep)."""
from floating_stones import things
from floating_stones.sheep import LONG, sheep
from heights_hours import EVENING

from .town import FIELD, STIRRER


def build(camera, look_only=False):
    u, v, long, faces = STIRRER
    things.stand(camera, sheep(64), *FIELD.seen(u, v), long, LONG, mirror=faces > 0, sink=0.02)
    EVENING.light()
    return camera
