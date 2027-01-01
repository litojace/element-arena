"""Paints over the rendered fishing close-up: sky, haze, pen, brush and paper.

  python paint_fishing.py <work folder> [name]   ->  <work>/<name>.png
"""
import os
import sys

import plazakit  # noqa: F401
import numpy as np
import paint
from noise import mix
from paint_court import CourtLayer
from PIL import Image
from scipy import ndimage as nd

from fishing import air, clouds
from fishing.view import BANK


def clouded(sky, strip):
    """The sky with the strip of clouds (cloud_strip.py) where the game lays
    it: in the game they drift, in this one still they rest."""
    larger, down, along = clouds.AS_DRAWN
    per = sky.shape[1] / clouds.WIDE
    im = Image.open(strip)
    size = round(clouds.WIDE * larger * per), round(clouds.TALL * larger * per)
    a = np.roll(np.asarray(im.resize(size, Image.LANCZOS), np.float32) / 255, round(along * size[0]), axis=1)[:, :sky.shape[1]]
    top, out = round(down * per), sky.copy()
    rows = slice(top, top + a.shape[0])
    out[rows] = mix(sky[rows], a[..., :3], a[..., 3])
    return out


def main(work, name="fishing"):
    layer = CourtLayer(work, name)
    away = layer.depth
    # A leaf's soft edge on the sky lies as far off as the leaf.
    near = nd.distance_transform_edt(layer.depth <= 0, return_distances=False, return_indices=True)
    img, veil = air.hazed(paint.light(layer, air.AIR), nd.median_filter(layer.depth[tuple(near)], 5))
    # The sky side of a hill's edge is as far away as the hill, for the pen.
    veil = np.where(layer.depth > 0, veil, nd.grey_dilation(veil, 7))
    # The pen draws where one thing stands clear of another. A jetty is near
    # and small, the bank far and large: measured by their distance, not in
    # units, both get the same line.
    layer.depth = np.where(layer.depth > 0, BANK * np.log(np.maximum(layer.depth, 1e-3) / 0.05), 0)
    ink = paint.pen(layer, air.AIR.pen) * (1 - np.clip(veil * 1.3, 0, 0.85))
    img = mix(clouded(paint.paint_skies(layer, air.SKY), os.path.join(work, "clouds-day.png")), img, paint.covered(layer, np.zeros(layer.shape, np.float32)))
    out = air.lifted(paint.finish(layer, air.AIR, img, ink), away)
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, name + ".png"))


if __name__ == "__main__":
    main(*sys.argv[1:3])
