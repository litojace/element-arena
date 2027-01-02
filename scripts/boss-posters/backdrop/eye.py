"""A poster's camera as numbers (page/poster.ts, eyeOf, is its other half).

The poster's world has x to the right, y up and z away from us; Blender's has
y away and z up. `view` says which spot of the arena (the game's px) lies under
the poster's (0, 0, 0), and how many of Blender's units one of its units is.
"""
import math

import courtkit  # noqa: F401
import numpy as np

from game_view import place


def unit(v):
    return v / np.linalg.norm(v)


def ways(eye):
    """The camera's right, up and ahead, in the poster's world."""
    ahead = unit(np.subtract(eye["to"], eye["from"]).astype(float))
    flat = unit(np.cross((0, 1, 0), ahead))
    high = np.cross(ahead, flat)
    a = math.radians(eye.get("roll", 0))
    return flat * math.cos(a) - high * math.sin(a), flat * math.sin(a) + high * math.cos(a), ahead


def blender(way):
    x, y, z = way
    return float(x), float(z), float(y)


def world(view, spot):
    """A spot of the poster's world in Blender's."""
    x, y, z = np.asarray(spot, float) * view["units"]
    left, back, _ = place(*view["spot"])
    return float(left) + x, float(back) + z, float(y)


def rays(view, shape):
    """Which way each point of the picture looks, in the poster's world:
    `across` and `up` for one unit away on the level."""
    (h, w), eye, (wide, tall) = shape, view["eye"], view["size"]
    right, up, ahead = ways(eye)
    half = math.tan(math.radians(eye["tall"]) / 2)
    u = ((np.arange(w) + 0.5) / w * 2 - 1)[None, :, None] * half * wide / tall
    v = (1 - (np.arange(h) + 0.5) / h * 2)[:, None, None] * half
    way = (ahead + u * right + v * up).astype(np.float32)
    along = np.maximum(way[..., 2], 0.05)
    return way[..., 0] / along, way[..., 1] / along


def on_floor(view, spot):
    """The game's px under a spot of the poster's world."""
    (x, y), k = view["spot"], view["units"]
    return x + spot[0] * k * 100, y - spot[2] * k * 65
