"""Still marsh water: what lies under it shows at the shore, the deep is dark
and green, and it mirrors what stands over it."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import WATER
from noise import mix, rgb, smooth, to_linear

from game_view import place

from . import palette as P
from .land import F, LAKE, POND, level, noise


def by_depth(deep, colours):
    """The color of water so deep (drawn px), from (depth, color) pairs."""
    at = [d for d, _ in colours]
    tones = np.array([rgb(c) for _, c in colours])
    return np.stack([np.interp(deep, at, tones[:, i]) for i in range(3)], -1).astype(F)


def _material():
    """Mostly the color of its depth, and over that a mirror: Blender's own."""
    name = "marsh-water"
    if name in kit.MATERIALS:
        return kit.MATERIALS[name]
    m = kit.MATERIALS[name] = kit.D.materials.new(name)
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    n.set("Base Color", n.add("Attribute", attribute_name="tint").outputs[0])
    n.set("Roughness", 0.07)
    n.set("Specular IOR Level", 0.95)
    n.set("IOR", 1.75)
    # Long low waves, just enough to break a mirrored stem.
    spread = n.add("Mapping", {"Vector": at, "Scale": (1.0, 3.6, 0.0)}).outputs[0]
    ripple = n.add("TexNoise", {"Vector": spread, "Scale": 2.6, "Detail": 3}).outputs[0]
    n.set("Normal", n.add("Bump", {"Height": ripple, "Strength": 0.10, "Distance": 0.05}).outputs[0])
    return m


def sky_on(x, y, colour, how):
    """The evening's clouds lying on the water, in long soft streaks."""
    streak = noise(x / 3.4, y, 58, 61, 4)
    colour = mix(colour, rgb(P.MIRROR), how * smooth(0.52, 0.74, streak))
    return colour * (1 - 0.16 * smooth(0.46, 0.30, streak))[..., None]


def sheet(name, x, y, colour, up, keep):
    """The surface over a grid of game px, only where `keep` says there is water."""
    h, w = x.shape
    i = np.arange(h * w).reshape(h, w)
    faces = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    faces = faces[keep.reshape(-1)[faces].any(1)]
    if not len(faces):
        return None
    points = np.stack(place(x, y, np.broadcast_to(F(up), x.shape)), -1).astype(F).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(name, points, faces, _material(), to_linear(np.clip(colour, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=WATER)


def grid(x0, x1, y0, y1, step):
    return np.meshgrid(np.arange(x0, x1 + step, step, F), np.arange(y0, y1 + step, step, F))


def lake(window):
    x, y = grid(*window, 5)
    land = level(x, y)
    deep = np.maximum(LAKE - land, 0)
    colour = sky_on(x, y, by_depth(deep, P.LAKE), 0.34 * smooth(3, 22, deep))
    # Its edge is wet and dark, with a pale line where it touches the mud.
    return sheet("lake", x, y, colour, LAKE, land < LAKE + 6)


def pond(name, a, b, r):
    """A pond's water, level a hand below its lip."""
    x, y = grid(a - r - 6, a + r + 6, b - r - 6, b + r + 14, 2)
    off = r - np.hypot(x - a, y - b)
    deep = 26 * smooth(0, 66, off + (noise(x, y, 40, 62, 3) - 0.5) * 26)
    colour = sky_on(x, y, by_depth(deep, P.POND), 0.16 * smooth(8, 24, deep))
    return sheet(name, x, y, colour, POND, off > -5)
