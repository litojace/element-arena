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

from fishing import air
from fishing.view import BANK


def main(work, name="fishing"):
    layer = CourtLayer(work, name)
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
    img = mix(paint.paint_skies(layer, air.SKY), img, paint.covered(layer, np.zeros(layer.shape, np.float32)))
    out = paint.finish(layer, air.AIR, img, ink)
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, name + ".png"))


if __name__ == "__main__":
    main(*sys.argv[1:3])
