"""Paints over a render of render.py: the story's light, air and warm pen.

  python paint_court.py <work> <name>   ->   <work>/<name>.png

Every wander of the brush, the pen and the paper hangs on the world, not on
the picture, so the court's pictures meet without a seam.
"""
import sys

import tools  # noqa: F401
import numpy as np
import paint
from noise import mix, rgb, smooth
from PIL import Image
from scipy import ndimage as nd

import lens as lenses
import world_noise as wn

AIR = paint.Air(haze="#f0cfae", near=0, far=1, least=0, most=0, lift="#0a0705", warm="#fff6ea", pen=0.8,
                sun=(0.16, 0.10, 0.02), shade=(0.03, 0.01, 0.05), rich=1.04)


class Picture(paint.Layer):
    def __init__(self, work, name):
        super().__init__(work, name)
        # past a thing's own edge there is no colour: carry its own out, so
        # that no black creeps in under the pen
        empty = self.alpha < 0.98
        if (~empty).any() and empty.any():
            near = nd.distance_transform_edt(empty, return_distances=False, return_indices=True)
            self.colour = self.colour[near[0], near[1]]

    def cloudy(self, units, seed, octaves=4):
        x0, _, r0, _ = self.meta["window"]
        rows, cols = (np.arange(n, dtype=np.float32) for n in self.shape)
        x, y = np.meshgrid((cols + 0.5) / self.scale + x0, (rows + 0.5) / self.scale + r0)
        return wn.at(x, y, units, seed, octaves)

    def places(self, lens):
        """Where in the world each point lies: how far away, how high up."""
        y = self.away(lens)
        rows = (np.arange(self.shape[0], dtype=np.float32)[:, None] + 0.5) / self.scale + self.meta["window"][2]
        return y, ((lens.row0 - rows) / 100 - y * lens.sin) / lens.cos


def thin_air(layer, lens):
    """Dusty air: none over the court, more the farther back and the deeper
    down past the ledge."""
    y, z = layer.places(lens)
    return np.clip(0.55 * smooth(14.8, 19.5, y) + 0.34 * smooth(-0.35, -1.25, z), 0, 0.8) * (layer.depth > 0)


def main(work, name):
    lens, layer = lenses.load(work), Picture(work, name)
    air = thin_air(layer, lens)
    img = mix(paint.light(layer, AIR), rgb(AIR.haze), air)
    ink = paint.pen(layer, AIR.pen) * (1 - np.clip(air * 1.2, 0, 0.8))
    out = np.dstack([paint.finish(layer, AIR, img, ink), np.maximum(layer.alpha, smooth(0, 0.62, ink))])
    if not layer.meta["what"].startswith("block"):
        out = out[..., :3]
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{work}/{name}.png")


if __name__ == "__main__":
    main(*sys.argv[1:3])
