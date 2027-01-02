"""The brush for clouds of fog (fog.py): the render's light in the painter's
three colors, haze over what is far, their own soft edge."""
import os

import cv2
import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

F = np.float32
NEIGHBOURS = ((0.6, 1.0), (1.5, 0.1), (4.0, 0.02), (10.0, 4e-3), (24.0, 8e-4), (60.0, 1e-4))  # how far it looks for whole cloud, in units, and how much that counts
DEEP_IN = 5.0  # how far inside a whole cloud its rim takes its light from, in units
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
    tops round a place across: (unit, how wide, color, how strong). `rim`: its
    thin edge takes the light of what is behind it, and not its own few
    grains'; "inside": that of the whole cloud next to it, for clouds rendered
    alone. `hued`: how much of its light's own hue it keeps."""

    def __init__(self, layer, light, camera, shine=None, rim=False, hued=0.0):
        self.layer, self.camera, self.shine, self.hued = layer, camera, shine, hued
        light = light.astype(F)
        alpha = np.clip(light[..., 3], 0, 1)
        self.cover = cv2.GaussianBlur(cv2.medianBlur(alpha, 5), (0, 0), 1.3 * layer.scale)
        self.lum = self._from_inside(light, alpha) if rim == "inside" else self._behind_the_rim(light) if rim else self._own(light, alpha)
        self.light = light

    def _own(self, light, alpha):
        lum = light[..., :3].mean(-1) / np.maximum(alpha, 0.05)
        return self.layer.blur(lum * self.cover, 0.6) / np.maximum(self.layer.blur(self.cover, 0.6), 0.02)

    def _behind_the_rim(self, light):
        seen, alpha = light[..., :3].mean(-1), light[..., 3]  # both as thin as the fog is there
        even = lambda units: self.layer.blur(seen, units) / np.maximum(self.layer.blur(alpha, units), 1e-3)
        whole = smooth(0.75, 0.98, self.cover)
        return even(5.0) * (1 - whole) + even(0.6) * whole

    def _from_inside(self, light, alpha):
        across = 2 * round(DEEP_IN * self.layer.scale) + 1
        disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (across, across))
        whole = cv2.morphologyEx((alpha > 0.97).astype(np.uint8), cv2.MORPH_CLOSE, disc)      # no holes,
        whole = cv2.morphologyEx(cv2.erode(whole, disc), cv2.MORPH_OPEN, disc).astype(F)      # no crumbs, and not its outermost points: those are bright and ragged
        seen = light[..., :3].mean(-1) * whole
        lum, near = 0.0, 1e-9
        for units, counts in NEIGHBOURS:                     # the closer, the more it counts: no step where the cloud thins out
            lum = lum + counts * self.layer.blur(seen, units)
            near = near + counts * self.layer.blur(whole, units)
        return lum / near

    def _hue(self):
        """The color of the light on it, as large as a cloud's head."""
        soft = np.stack([self.layer.blur(self.light[..., i], 14.0) for i in range(3)], -1)
        return soft / np.maximum(soft.mean(-1, keepdims=True), 1e-4)

    def _shone(self, body, tones):
        unit, wide, colour, strong = self.shine
        cols = (np.arange(self.layer.shape[1], dtype=F)[None] + 0.5) / self.layer.scale + self.layer.meta["window"][0]
        there = np.exp(-(((cols - unit) / wide) ** 2)) * smooth(tones[1] * 0.92, tones[2], self.lum)
        return mix(body, rgb(colour), there * strong)

    def over(self, air, img, solid, tones=TONES):
        """The picture with the fog over it, and how much of each point is
        hid. `tones`: more in the shade gives the clouds more form."""
        tones = np.percentile(self.lum[self.cover > 0.9], tones)
        body = np.stack([np.interp(self.lum, tones, [rgb(c)[i] for c in air.sea]) for i in range(3)], -1).astype(F)
        if self.hued:
            body = np.clip(body * self._hue() ** self.hued, 0, 1).astype(F)
        if self.shine:
            body = self._shone(body, tones)
        if self.camera:
            away = air.least + (air.most - air.least) * smooth(air.near, air.far, _far(self.layer, self.camera))
            body = mix(body, rgb(air.haze), away * np.ones(self.layer.shape, F))
        whole = self.cover + solid * (1 - self.cover)
        return mix(img, body, self.cover / np.maximum(whole, 1e-3)).astype(F), whole.astype(F)


def read(layer, stem, camera, **how):
    """The layer's fog (`how`: the Fog's options), or None."""
    return Fog(layer, np.load(path(stem)), camera, **how) if os.path.exists(path(stem)) else None
