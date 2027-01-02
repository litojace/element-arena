"""The chair's near side alone (wish-wall-chair-near)."""
from peaks_hours import DAWN

from . import chair


def build(camera, look_only=False):
    chair.near(right=False)
    DAWN.light()
    return camera
