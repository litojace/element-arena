"""The last of the old wax, shut over the Terrace's own stair
(high-steps-wax)."""
from peaks_hours import DUSK

from .terrace import shut


def build(camera, look_only=False):
    shut()
    DUSK.light()
    return camera
