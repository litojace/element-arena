"""A picture with no things in it for the pen to follow: light alone."""
import comickit  # noqa: F401
import cv2
import numpy as np
import paint as trail

F = np.float32
GRAIN = 1.6                         # pixels: how far a render's grain is smoothed out of a cloud's edge


class Plain(trail.Layer):
    def __init__(self, window, scale, light=None):
        x0, x1, r0, r1 = window
        self.meta, self.scale = dict(window=window, scale=scale), scale
        self.light = light
        self.shape = light.shape[:2] if light is not None else (round((r1 - r0) * scale), round((x1 - x0) * scale))

    def finished(self, air, colour, cover):
        """The painter's brush and paper over it, without a pen."""
        return np.dstack([trail.finish(self, air, colour, np.zeros(self.shape, F)), cover])

    def fog(self, air, camera=None):
        """Its clouds of fog, painted (comic-blender/fog_brush.py)."""
        import fog_brush
        nothing, light = np.zeros(self.shape, F), cv2.GaussianBlur(self.light.astype(F), (0, 0), GRAIN)
        return self.finished(air, *fog_brush.Fog(self, light, camera).over(air, np.zeros((*self.shape, 3), F), nothing))
