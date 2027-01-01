"""A court's ground as one sheet: a height and a color for each point, given
by the court (`lie(x, y)` in the game's px -> up in drawn px, color)."""
import bpy
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND
from noise import smooth, to_linear

from game_view import place

F = np.float32
# What the color goes toward deep in a crease, unless the court has its own (CREVICE).
CREVICE = "#5a2f34"


def material(crevice=CREVICE):
    """Fine grain on the color each point has: calm, for fighters stand on it."""
    m = bpy.data.materials.new("court-ground")
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    grain = n.add("TexNoise", {"Vector": at, "Scale": 26, "Detail": 4}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grain, 0.3, 0.7, 0.965, 1.035)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.45}, samples=8).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear(crevice), n.ramp(ao, 0.80, 0.25, 0, 0.55)))
    n.set("Normal", n.add("Bump", {"Height": grain, "Strength": 0.10, "Distance": 0.02}).outputs[0])
    n.set("Roughness", 0.96)
    n.set("Specular IOR Level", 0.08)
    return m


def ripples(along, long, steep=0.72):
    """Sand the wind has worked, seen along the wind: a long slope up, a short
    one down its lee, `long` px from crest to crest. 0 to 1."""
    t = along / long
    t = t - np.floor(t)
    return np.where(t < steep, t / steep, (1 - t) / (1 - steep))


def cracked(x, y, wide, seed, squash=0.65):
    """Dry clay: 1 along the cracks, 0 on the plates, about `wide` px across."""
    u, v = x / wide, y / (wide * squash)
    i, j = np.floor(u), np.floor(v)
    first, second = np.full(x.shape, 9.0, F), np.full(x.shape, 9.0, F)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            p, q = i + a, j + b
            roll = lambda k: np.modf(np.abs(np.sin(p * 127.1 + q * 311.7 + seed * 17.3 + k) * 43758.5453))[0]
            d = np.hypot(p + 0.15 + 0.7 * roll(0) - u, q + 0.15 + 0.7 * roll(5.1) - v)
            first, second = np.minimum(first, d), np.minimum(second, np.maximum(first, d))
    return smooth(0.11, 0.02, second - first)


def lay(lie, window, step, crevice=CREVICE):
    """The ground under a window of the picture (px: x0, x1, y0, y1)."""
    x0, x1, y0, y1 = window
    x, y = np.meshgrid(np.arange(x0, x1 + step, step, F), np.arange(y0, y1 + step, step / 1.3, F))
    up, colour = lie(x, y)
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    points = np.stack(place(x, y, up), -1).astype(F).reshape(-1, 3)
    me = kit.raw_mesh("ground", points, faces, material(crevice), to_linear(np.clip(colour, 0, 1)).reshape(-1, 3))
    return kit.stand(me, (0, 0, 0), index=GROUND)
