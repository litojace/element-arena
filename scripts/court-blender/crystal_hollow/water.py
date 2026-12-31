"""Still water: the lake round the shelf, the one behind it, the pools. It has
no waves; it mirrors what stands by it."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import WATER as KIND
from noise import mix, rgb, smooth, to_linear

from game_view import place

from . import ground as G
from . import palette as P

F = np.float32
# How far in from the shelf's corners the shallows turn, in px.
ROUND = 90
_made = []


def material():
    if _made and _made[0].name in kit.D.materials:
        return _made[0]
    _made.clear()
    m = kit.D.materials.new("still-water")
    n = kit.Nodes(m)
    col = n.add("Attribute", attribute_name="tint").outputs[0]
    n.set("Base Color", col)
    n.set("Emission Color", col)
    n.set("Emission Strength", 0.12)
    n.set("Roughness", 0.05)
    n.set("Metallic", 0.30)
    n.set("Specular IOR Level", 0.8)
    _made.append(m)
    return m


def sheet(name, x0, x1, y0, y1, up, step, tint):
    x, y = np.meshgrid(np.arange(x0, x1 + step, step, F), np.arange(y0, y1 + step, step, F))
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    points = np.stack(place(x, y, np.full_like(x, up)), -1).astype(F).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(name, points, faces, material(), to_linear(np.clip(tint(x, y), 0, 1)).reshape(-1, 3)), (0, 0, 0), index=KIND)


def _lake(x, y):
    """Light at the shelf's foot, dark further out; here and there a glow from below."""
    across = np.maximum.reduce([ROUND - G.SIDE - x, x - 1600 - G.SIDE + ROUND, np.zeros_like(x)])
    down = np.maximum(y - G.FRONT + ROUND, 0)
    away = np.hypot(across, down) - ROUND + (G.noise(x, y, 110, 50, 2) - 0.5) * 110
    colour = mix(mix(rgb(P.WATER_EDGE), rgb(P.WATER), smooth(-30, 60, away)), rgb(P.WATER_DEEP), smooth(40, 330, away))
    return mix(colour, rgb(P.WATER_EDGE), 0.45 * smooth(0.60, 0.80, G.noise(x, y, 330, 51, 3)))


def _upper(x, y):
    deep = smooth(G.SHORE, G.SHORE - 46, y) * smooth(G.FAR - 4, G.FAR + 34, y)
    return mix(rgb(P.WATER_EDGE), rgb(P.WATER), deep)


def _pool(x, y):
    inside = G.pools(x, y)
    return mix(mix(rgb(P.RIM), rgb(P.WATER_EDGE), smooth(-1, 6, inside)), rgb(P.WATER), smooth(5, 26, inside))


def fill():
    sheet("lake", -860, 2460, G.BACK - 30, 1760, G.LAKE, 10, _lake)
    sheet("upper-lake", -860, 2460, G.FAR - 30, G.SHORE + 16, G.UPPER_LAKE, 6, _upper)
    for k, (x, y, r) in enumerate(G.POOLS):
        sheet(f"pool-{k}", x - r * 1.5, x + r * 1.5, y - r, y + r, G.WATER, 2, _pool)
