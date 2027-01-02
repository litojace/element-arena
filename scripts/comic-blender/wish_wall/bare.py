"""The Wall at dawn, its lanterns taken down, the cords and pegs left
(wish-wall-bare)."""
from peaks_hours import DAWN

from . import wall


def build(camera, look_only=False):
    wall.stand(hung=False)
    DAWN.light()
    return camera
