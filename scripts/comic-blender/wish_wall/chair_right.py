"""The chair turned about, facing right (wish-wall-chair-right)."""
from peaks_hours import DAWN

from . import chair


def build(camera, look_only=False):
    chair.whole(right=True)
    DAWN.light()
    return camera
