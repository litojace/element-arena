"""Renders and paints the pond's strip of drifting clouds.

  python cloud_strip.py <work folder> day|night [--scale 2] [--samples 48]   ->  <work>/clouds-<hour>.png
"""
import argparse
import os
from dataclasses import replace

import plazakit  # noqa: F401
import cv2
import fog
import fog_brush
import kit
import model
import numpy as np
from PIL import Image

from fishing import clouds
from fishing.hours import HOURS

F = np.float32


class Strip:
    """What the fog's brush asks of a layer."""

    def __init__(self, shape, scale):
        self.shape, self.scale = shape, scale

    def blur(self, a, units):
        return cv2.GaussianBlur(a.astype(F), (0, 0), max(0.3, units * self.scale))


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("hour", choices=tuple(HOURS))
    a.add_argument("--scale", type=float, default=2.0)
    a.add_argument("--samples", type=int, default=48)
    o = a.parse_args()
    kit.start()
    hour = HOURS[o.hour]
    clouds.build(hour)
    clouds.look(o.scale)
    model.engine(o.samples)
    fog.alone()
    stem = os.path.join(o.work, "clouds-" + o.hour)
    light = model.shot(stem + "-tmp", "RGBA")
    blank = np.zeros((*light.shape[:2], 3), F)
    fog_brush.TONES = hour.cloud_tones  # the brush shares out its three tones by these
    img, cover = fog_brush.Fog(Strip(light.shape[:2], o.scale), light, None).over(replace(hour.air, sea=hour.clouds), blank, np.zeros(light.shape[:2], F))
    Image.fromarray((np.clip(np.dstack([img, cover]), 0, 1) * 255 + 0.5).astype(np.uint8)).save(stem + ".png")


if __name__ == "__main__":
    main()
