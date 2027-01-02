"""A render of the close-up, painted over: haze, pen, brush and paper."""
import plazakit  # noqa: F401
import numpy as np
import paint
from kinds import WATER
from paint_court import CourtLayer
from scipy import ndimage as nd

from . import air
from .view import BANK


def painted(work, name, hour):
    """What stands in the picture, how much of each point it covers, and how
    much of that is things, not water."""
    layer = CourtLayer(work, name)
    away = layer.depth
    # A leaf's soft edge on the sky lies as far off as the leaf.
    near = nd.distance_transform_edt(layer.depth <= 0, return_distances=False, return_indices=True)
    img, veil = air.hazed(paint.light(layer, hour.air), nd.median_filter(layer.depth[tuple(near)], 5), hour.air.haze)
    # The sky side of a hill's edge is as far away as the hill, for the pen.
    veil = np.where(layer.depth > 0, veil, nd.grey_dilation(veil, 7))
    # The pen draws where one thing stands clear of another. A jetty is near
    # and small, the bank far and large: measured by their distance, not in
    # units, both get the same line.
    layer.depth = np.where(layer.depth > 0, BANK * np.log(np.maximum(layer.depth, 1e-3) / 0.05), 0)
    ink = paint.pen(layer, hour.air.pen) * (1 - np.clip(veil * 1.3, 0, 0.85))
    done = air.lifted(paint.finish(layer, hour.air, img, ink), away, hour.deepest)
    things = np.maximum(((layer.kind != WATER) & (layer.kind != 0)).astype(np.float32), ink)
    return np.clip(done, 0, 1), np.maximum(layer.alpha, ink), things


def bare_sky(work, name, hour):
    """The sky behind that render."""
    layer = CourtLayer(work, name)
    return paint.finish(layer, hour.air, paint.paint_sky(layer, hour.above), np.zeros(layer.shape, np.float32))
