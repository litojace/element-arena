"""The brush for clouds of fog (fog.py): the render's light in the painter's
three colors, haze over what is far, their own soft edge."""
import os

import cv2
import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

F = np.float32
TONES = (1.5, 45, 99)  # which of its points take the shade, the body and the light


def path(stem):
    return stem + "-fog.npy"


def _far(layer, camera):
    """How far away its level lies on each row."""
    _, _, top, _ = layer.meta["window"]
    rows = (np.arange(layer.shape[0], dtype=F)[:, None] + 0.5) / layer.scale + top
    return camera.focal * camera.eye / np.maximum(rows - camera.horizon, 1.0)


class Fog:
    """A layer's fog. `camera`: the one that saw it lie level; None for fog
    that stands facing us, all of it as far."""

    def __init__(self, layer, light, camera):
        self.layer, self.camera = layer, camera
        light = light.astype(F)
        alpha = np.clip(light[..., 3], 0, 1)
        self.cover = cv2.GaussianBlur(cv2.medianBlur(alpha, 5), (0, 0), 0.8 * layer.scale)
        lum = light[..., :3].mean(-1) / np.maximum(alpha, 0.05)
        self.lum = layer.blur(lum * self.cover, 0.6) / np.maximum(layer.blur(self.cover, 0.6), 0.02)

    def over(self, air, img, solid):
        """The picture with the fog over it, and how much of each point is
        hid."""
        tones = np.percentile(self.lum[self.cover > 0.9], TONES)
        body = np.stack([np.interp(self.lum, tones, [rgb(c)[i] for c in air.sea]) for i in range(3)], -1).astype(F)
        if self.camera:
            away = air.least + (air.most - air.least) * smooth(air.near, air.far, _far(self.layer, self.camera))
            body = mix(body, rgb(air.haze), away * np.ones(self.layer.shape, F))
        whole = self.cover + solid * (1 - self.cover)
        return mix(img, body, self.cover / np.maximum(whole, 1e-3)).astype(F), whole.astype(F)


def read(layer, stem, camera):
    """The layer's fog, or None."""
    return Fog(layer, np.load(path(stem)), camera) if os.path.exists(path(stem)) else None
