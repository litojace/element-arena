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
from .hall import ISLES

F = np.float32
ROOF = 100.0  # how high the roof hangs (units): over the camera, so it never stands in view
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
    # What it mirrors keeps its own colors.
    n.set("Coat Weight", 1.0)
    n.set("Coat Roughness", 0.015)
    n.set("Coat IOR", 2.1)
    _made.append(m)
    return m


def roof():
    """The hall's dark roof, far overhead: only the water sees it, as what it
    mirrors. The light falls through it."""
    corners = [(-400, -400, ROOF), (400, -400, ROOF), (400, 400, ROOF), (-400, 400, ROOF)]
    o = kit.stand(kit.raw_mesh("roof", np.array(corners, F), np.array([(3, 2, 1, 0)]), kit.hue(P.WATER_DEEP, worn=0, mottle=0, vary=0, glow=0.8), None), (0, 0, 0), index=KIND)
    o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False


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
    colour = mix(colour, rgb(P.WATER_EDGE), 0.45 * smooth(0.60, 0.80, G.noise(x, y, 330, 51, 3)))
    for a, b, wide, _ in ISLES:
        # The shallows round a rock, where its foot goes under.
        off = np.hypot((x - a) / (wide * 0.62), (y - b + G.LAKE) / (wide * 0.40))
        colour = mix(colour, rgb(P.WATER_EDGE), 0.75 * smooth(1.25, 0.80, off))
    return colour


def _upper(x, y):
    deep = smooth(G.SHORE, G.SHORE - 46, y) * smooth(G.FAR - 4, G.FAR + 34, y)
    return mix(rgb(P.WATER_EDGE), rgb(P.WATER), deep)


def _pool(x, y):
    inside = G.pools(x, y)
    colour = mix(mix(rgb(P.RIM) * 0.8, rgb(P.WATER_EDGE), smooth(-1, 4, inside)), rgb(P.WATER), smooth(3, 15, inside))
    colour = mix(colour, rgb(P.WATER_DEEP), 0.85 * smooth(12, 32, inside))
    # The bank toward the light lays its shade on the water; past it the hall's light lies on it.
    colour = mix(colour, rgb(P.WATER_DEEP) * 0.7, 0.75 * smooth(9, 1, G.pools(x - 7, y - 5)))
    across = x * 0.35 + y / G.SQUASH + (G.noise(x, y, 40, 52, 2) - 0.5) * 12
    streak = smooth(0.80, 1.0, np.sin(across / 9.5)) * smooth(0.45, 0.62, G.noise(x, y, 70, 53, 2))
    return mix(colour, rgb(P.TEAL.light), 0.26 * streak * smooth(6, 14, inside))


def fill():
    roof()
    sheet("lake", -860, 2460, G.BACK - 30, 1760, G.LAKE, 10, _lake)
    sheet("upper-lake", -860, 2460, G.FAR - 30, G.SHORE + 16, G.UPPER_LAKE, 6, _upper)
    for k, (x, y, r) in enumerate(G.POOLS):
        sheet(f"pool-{k}", x - r * 1.5, x + r * 1.5, y - r, y + r, G.WATER, 2, _pool)
