"""The short column (lancers-court-column)."""
from promenade_hours import COURT

from . import near


def build(camera, look_only=False):
    near.column()
    COURT.light()
    return camera
