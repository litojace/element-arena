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
    that stands facing us, all of it as far. `shine`: a low light lies on its
    tops round a place across: (unit, how wide, color, how strong). `tones`:
    another share of it in the shade, the body and the light (TONES)."""

    def __init__(self, layer, light, camera, shine=None, tones=TONES):
        self.layer, self.camera, self.shine, self.tones = layer, camera, shine, tones
        light = light.astype(F)
        alpha = np.clip(light[..., 3], 0, 1)
        self.cover = cv2.GaussianBlur(cv2.medianBlur(alpha, 5), (0, 0), 1.3 * layer.scale)
        seen, alpha = light[..., :3].mean(-1), light[..., 3]  # both as thin as the fog is there
        even = lambda units: layer.blur(seen, units) / np.maximum(layer.blur(alpha, units), 1e-3)
        whole = smooth(0.75, 0.98, self.cover)
        self.lum = even(5.0) * (1 - whole) + even(0.6) * whole  # its thin edge takes the light of what is behind it

    def _shone(self, body, tones):
        unit, wide, colour, strong = self.shine
        cols = (np.arange(self.layer.shape[1], dtype=F)[None] + 0.5) / self.layer.scale + self.layer.meta["window"][0]
        there = np.exp(-(((cols - unit) / wide) ** 2)) * smooth(tones[1] * 0.92, tones[2], self.lum)
        return mix(body, rgb(colour), there * strong)

    def over(self, air, img, solid):
        """The picture with the fog over it, and how much of each point is
        hid."""
        tones = np.percentile(self.lum[self.cover > 0.9], self.tones)
        body = np.stack([np.interp(self.lum, tones, [rgb(c)[i] for c in air.sea]) for i in range(3)], -1).astype(F)
        if self.shine:
            body = self._shone(body, tones)
        if self.camera:
            away = air.least + (air.most - air.least) * smooth(air.near, air.far, _far(self.layer, self.camera))
            body = mix(body, rgb(air.haze), away * np.ones(self.layer.shape, F))
        whole = self.cover + solid * (1 - self.cover)
        return mix(img, body, self.cover / np.maximum(whole, 1e-3)).astype(F), whole.astype(F)


def read(layer, stem, camera, shine=None):
    """The layer's fog, or None."""
    return Fog(layer, np.load(path(stem)), camera, shine) if os.path.exists(path(stem)) else None
