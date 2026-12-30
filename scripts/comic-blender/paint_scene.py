"""Paints over a comic backdrop's render with the trail maps' brush: their
light, haze, thin warm pen, sky, clouds and paper (trail-blender/paint.py),
read through a panel's perspective camera.

  python paint_scene.py <work folder> <place> [--camera panel] [--layers far,mid]

Leaves <camera>-<layer>.png beside the renders: `far` opaque with its sky, the
others see-through where nothing stands.
"""
import argparse
import importlib
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trailkit  # noqa: E402,F401
import cv2  # noqa: E402
import numpy as np  # noqa: E402
import paint as trail  # noqa: E402
from noise import mix, rgb  # noqa: E402
from PIL import Image  # noqa: E402

F = np.float32
# The pen's own idea of depth: it draws a line where depth jumps by so much,
# measured on a map whose rows lie evenly. In perspective a step of the same
# picture grows with distance, so depth is read against how far it is.
EVEN = 8.0


class PanelLayer(trail.Layer):
    def away(self, camera=None):
        """How far each point lies from us, in the layer's own units."""
        return self.true

    def for_the_pen(self):
        self.true = self.depth
        self.depth = np.where(self.depth > 0, EVEN * (1 + np.log(np.maximum(self.depth, 1e-3) / EVEN)) + 30, 0).astype(F)
        return self


def see_through(layer, sky):
    """The clouds alone: painted over black and over white, what differs is
    what shows between them."""
    on = lambda v: trail.paint_clouds(layer, sky, np.full((*layer.shape, 3), v, F))
    black, white = on(0.0), on(1.0)
    alpha = np.clip(1 - (white - black).mean(-1), 0, 1)
    return np.dstack([np.clip(black / np.maximum(alpha, 1e-3)[..., None], 0, 1), alpha])


def settled(layer, wide):
    """Thrown earth thins out into the ground it lies on over `wide` units,
    never with a rim."""
    there = (layer.kind > 0).astype(np.uint8)
    there[[0, -1], :] = there[:, [0, -1]] = 0
    inside = cv2.distanceTransform(there, cv2.DIST_L2, 5) / layer.scale
    ground = inside / wide + (layer.cloudy(9, 41, 3) - 0.5) * 0.9
    return np.where(layer.kind == trail.THING, 1.0, trail.smooth(0.0, 0.9, ground)).astype(F)


def painted(layer, name, air, sky, settle):
    if name == "clouds":
        return see_through(layer, sky)
    layer.for_the_pen()
    away = trail.haze(layer, air, None)
    img = mix(trail.light(layer, air), rgb(air.haze), away)
    ink = trail.pen(layer, air.pen) * (1 - np.clip(away * 1.1, 0, 0.8))
    solid = trail.covered(layer, np.zeros(layer.shape, F))
    if name == "far":
        return trail.finish(layer, air, mix(trail.paint_sky(layer, sky), img, solid), ink)
    if name in settle:
        solid, ink = solid * settled(layer, settle[name]), ink * settled(layer, settle[name])
    return np.dstack([trail.finish(layer, air, img, ink), np.maximum(solid, ink * (solid > 0))])


def save(out, path):
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("place")
    a.add_argument("--camera", default="panel")
    a.add_argument("--layers", default="far,clouds,mid,near")
    o = a.parse_args()
    air = importlib.import_module(o.place + ".air")
    for name in o.layers.split(","):
        layer = PanelLayer(o.work, f"{o.camera}-{name}")
        save(painted(layer, name, air.AIR.get(name), air.SKY, air.SETTLE), os.path.join(o.work, f"{o.camera}-{name}.png"))
        print("painted", name, layer.shape, flush=True)


if __name__ == "__main__":
    main()
