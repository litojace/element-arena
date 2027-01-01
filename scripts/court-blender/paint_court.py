"""Paints over a court's rendered part: the painter's light, haze on what lies
far off, the thin warm pen, the brush and the paper.

  python paint_court.py <work folder> <part> [name]   ->  <work>/<name or part>.png

The brush, the pen and the paper follow the world, not the picture, so parts
painted apart meet without a seam. Colors and widths: the court's `air.py`.
"""
import importlib
import json
import os
import sys

import courtkit  # noqa: F401
import numpy as np
import paint
from kinds import GROUND
from noise import mix, rgb, smooth
from PIL import Image
from scipy import ndimage as nd

import world_noise as wn
from camera import UNIT
from game_view import UP, VIEW

F = np.float32
# The seeds of the two sheets paint.finish moves the picture by.
BRUSH = 31, 32


class CourtLayer(paint.Layer):
    """A render read back, whose noise lies on the world's own px."""

    def __init__(self, work, name):
        super().__init__(work, name)
        self.stem = os.path.join(work, name)
        self.wander = 1
        self.hidden = 0  # how much of each point clouds hide: air() may set it
        # Where a thing hardly covers a pixel its color there is only grain:
        # the pen along its edge draws on the color next to it.
        solid = self.alpha > 0.7
        if solid.any() and not solid.all():
            near = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
            self.colour = self.colour[tuple(near)]

    def cloudy(self, units, seed, octaves=4):
        if seed in BRUSH and self.wander != 1:
            return 0.5 + (self.sheet(units, seed, octaves) - 0.5) * F(self.wander)
        return self.sheet(units, seed, octaves)

    def sheet(self, units, seed, octaves):
        x0, _, y0, _ = self.meta["window"]
        h, w = self.shape
        x = np.arange(w, dtype=F)[None] / self.scale + x0
        y = np.arange(h, dtype=F)[:, None] / self.scale + y0
        return wn.at(np.broadcast_to(x, (h, w)), np.broadcast_to(y, (h, w)), units, 9000 + seed, octaves)

    def rows(self):
        return np.arange(self.shape[0], dtype=F)[:, None] / self.scale + self.meta["window"][2]

    def up(self):
        """How high each point stands, in px drawn up from its own ground."""
        x0, x1, y0, y1 = self.meta["window"]
        row = ((y0 + y1) / 2 - self.rows()) / UNIT
        return (UP * (row * VIEW.cos - (self.depth - self.meta["back"]) * VIEW.sin)).astype(F)

    def cols(self):
        return np.arange(self.shape[1], dtype=F)[None] / self.scale + self.meta["window"][0]


def speckle(layer, wide, seed):
    """Grains about `wide` px across, evenly strewn: a tile of blurred chance
    that meets itself, lying on the world's px. About -1 to 1."""
    side = 1024
    tile = nd.gaussian_filter(np.random.default_rng(seed).standard_normal((side, side)).astype(F), wide * layer.scale / 2.4, mode="wrap")
    x0, _, y0, _ = layer.meta["window"]
    h, w = layer.shape
    row, col = ((np.arange(n) + round(at * layer.scale)) % side for n, at in ((h, y0), (w, x0)))
    return tile[np.ix_(row, col)] / (2.5 * tile.std())


def grain(layer, img, veil, how):
    """Ground is made of grains: a fine speckle, and here and there a darker
    or a lighter one."""
    odd = speckle(layer, 2.0, 53)
    lit = 0.7 * speckle(layer, 1.1, 51) + 0.45 * speckle(layer, 2.6, 52) + 0.7 * smooth(0.86, 1.1, odd) - 1.1 * smooth(-0.86, -1.1, odd)
    return img * (1 + how * lit * (layer.kind == GROUND) * (1 - np.clip(veil, 0, 1)))[..., None]


def main(work, part, name=""):
    name = name or part
    layer = CourtLayer(work, name)
    look = importlib.import_module(layer.meta["folder"] + ".air")
    # How far the brush wanders (WANDER): 0 where things are built straight.
    layer.wander = getattr(look, "WANDER", 1)
    img = paint.light(layer, look.AIR)
    img, veil = look.air(layer, img)
    ink = paint.pen(layer, look.AIR.pen) * (1 - np.clip(veil, 0, 0.85)) * (1 - layer.hidden)
    done = paint.finish(layer, look.AIR, img, ink)
    # A court's air may say how grainy its ground is (GRAIN).
    if getattr(look, "GRAIN", 0):
        done = grain(layer, done, np.maximum(np.maximum(veil, ink), layer.hidden), look.GRAIN)
    out = np.dstack([done, np.maximum(layer.alpha, ink)])
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, name + ".png"))


if __name__ == "__main__":
    main(*sys.argv[1:4])
