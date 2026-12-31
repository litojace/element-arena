"""How the roof is painted over: night air, the signs' light in it, and the far
city half gone in the haze."""
import courtkit  # noqa: F401
import numpy as np
from kinds import FIRE
from noise import mix, rgb, smooth
from paint import Air, bloom

from game_view import VIEW

from .rain import rain

AIR = Air(haze="#5b4f9c", near=0, far=1, least=0, most=0, lift="#020208", warm="#f4f1ff",
          pen=0.95, sun=(0.02, 0.03, 0.05), shade=(0.02, 0.01, 0.05), rich=1.14, bloom=1.5,
          ink=(0.07, 0.065, 0.13), under=0.26)
# The rows over which the haze over the city thickens, and how thick it gets.
HAZE = (20.0, -260.0, 0.80)
# The signs' and the streets' light in it: rose low down between the houses,
# violet higher up.
LOW, FAR = "#a4488f", "#5f489c"
GRAIN = 0.05
# Walls, rails, slabs and signs are built straight: the brush holds still.
WANDER = 0


# The halo round a neon tube: how far it reaches (px of the scene), how strong.
HALO = (4.0, 0.62), (11.0, 0.62), (34.0, 0.80)


def neon(layer, img):
    """A lit tube: nearly white down its middle, its own color at the edge and
    in the air round it."""
    tube = (layer.kind == FIRE).astype(np.float32)
    if not tube.any():
        return img
    lit = layer.colour * tube[..., None]
    halo = sum(np.dstack([layer.blur(lit[..., i], reach) for i in range(3)]) * k for reach, k in HALO)
    img = 1 - (1 - img) * (1 - np.clip(halo, 0, 0.85))
    middle = smooth(0.70, 0.92, layer.blur(tube, 1.3)) * tube
    return mix(img, mix(layer.colour, rgb("#ffffff"), 0.62), middle * 0.9)


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 40
    veil = np.broadcast_to(HAZE[2] * smooth(HAZE[0], HAZE[1], rows), layer.shape)
    # Only what stands beyond the signs: they glow in front of it.
    veil = veil * smooth(0.3, 0.9, layer.away(VIEW))
    lit = neon(layer, bloom(layer, AIR, mix(img, mix(rgb(LOW), rgb(FAR), smooth(-110, -330, rows)), veil)))
    return rain(layer, lit), veil
