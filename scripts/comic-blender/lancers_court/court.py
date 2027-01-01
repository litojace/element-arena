"""The court, the gardens round it and the colonnade (lancers-court)."""
from promenade_hours import COURT

from . import colonnade, floor, walls


def build(camera, look_only=False):
    floor.lay()
    walls.stand()
    colonnade.stand()
    COURT.light()
    return camera
