"""Late that night, by the moon (atrium-night)."""
from promenade_hours import NIGHT

from . import court


def build(camera, look_only=False):
    court.stand(78)
    NIGHT.light()
    return camera
