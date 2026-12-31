"""Chapter 4's sunrise, down to where the sea of cloud hides it. Without
that chapter's moon: no screen has a place where the balloon, the words and the
clouds that drift by would all leave it whole."""
import comickit  # noqa: F401
import numpy as np
import paint as trail
import paint_scene
from heights_hours import SUNRISE
from panel_camera import WIDE

WINDOW = 0, WIDE, 0, 560
SUN = 2358, 450, 46, "#fffbe4"      # heights_dawn/air.py


def painted(layer):
    sky = paint_scene.with_sun(layer, trail.paint_sky(layer, SUNRISE.sky), SUN)
    return layer.finished(SUNRISE.far, sky, np.ones(layer.shape, np.float32))
