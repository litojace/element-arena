"""The south wall's rim (lancers-court-rim)."""
from promenade_hours import COURT

from . import near


def build(camera, look_only=False):
    near.rim()
    COURT.light()
    return camera
