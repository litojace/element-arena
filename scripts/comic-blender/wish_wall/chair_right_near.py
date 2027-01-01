"""That one's near side alone (wish-wall-chair-right-near)."""
from peaks_hours import DAWN

from . import chair


def build(camera, look_only=False):
    chair.near(right=True)
    DAWN.light()
    return camera
