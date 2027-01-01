"""The two electric rails (the court's hazards): a steel channel let into the
roof, two copper bars on their insulators in it, a band of yellow and black
along each lip, and a flat plate at each end. All of it lies level with the
slabs: people walk over it."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P

LIP = 6.5            # how wide the striped band is (px)
STRIPE = 17          # from one stripe to the next
BARS = (0.37, 0.63)  # where the two bars run, across the channel
HOLDER = 50          # from one insulator to the next
PLATE = 26           # how long the plate at each end is


def lamped(steel, across, down):
    """The little red lamp in the middle of an end plate, in its dark socket."""
    out = np.hypot(across, down)
    steel = mix(steel, rgb(P.LAMP), 0.35 * smooth(11, 5, out))
    steel = mix(steel, rgb(P.RUBBER), smooth(6.6, 5.8, out))
    steel = mix(steel, rgb(P.LAMP), smooth(5.0, 4.2, out))
    return mix(steel, rgb(P.LAMP_LIT), 0.9 * smooth(2.6, 1.2, np.hypot(across, down + 1.4)))


def rail(x, y, r, colour, up):
    long, wide = x - r["x"], y - r["y"]
    side = np.minimum(wide, r["h"] - wide)
    end = np.minimum(long, r["w"] - long)
    inside = np.minimum(side, end)
    worn = wn.at(x, y, 24, 731, 4)
    # The steel frame round it, bedded in the slabs.
    colour = mix(colour, rgb(P.JOINT), 0.75 * smooth(-4.5, -1.5, inside) * smooth(1, -1, inside))
    here = smooth(-0.8, 0.8, inside)
    # The channel, dark at its far wall, where our light doesn't reach.
    deep = mix(rgb(P.CHANNEL), rgb(P.CHANNEL_LIT), 0.42 * smooth(LIP + 3, r["h"] - LIP, wide))
    deep = deep * (1 - 0.32 * smooth(LIP + 4, LIP, wide) + 0.05 * (worn - 0.5))[..., None]
    for k in BARS:
        off = wide - r["h"] * k
        deep = mix(deep, rgb(P.RUBBER), 0.7 * smooth(4.0, 2.4, np.abs(off - 1.4)))
        deep = mix(deep, mix(rgb(P.COPPER), rgb(P.COPPER_LIT), smooth(0.6, -1.4, off)), smooth(2.3, 1.5, np.abs(off)))
    # A holder grips both bars every so often.
    grip = np.abs(long / HOLDER - np.floor(long / HOLDER) - 0.5) * HOLDER
    deep = mix(deep, rgb("#c9cddd"), 0.9 * smooth(3.6, 2.8, grip) * smooth(LIP + 1, LIP + 2.2, side))
    deep = mix(deep, rgb(P.RUBBER), 0.6 * smooth(1.0, 0.4, np.abs(grip - 3.6)) * smooth(LIP + 1, LIP + 2.2, side))
    # The striped lips; their paint is chipped, and lit along the outer edge.
    t = (long + np.where(wide < r["h"] / 2, wide, -wide) * 1.1) / STRIPE
    band = smooth(0.31, 0.21, np.abs(t - np.floor(t) - 0.5))
    stripes = mix(rgb(P.BLACK), rgb(P.YELLOW), band * (0.55 + 0.45 * smooth(0.36, 0.52, worn)))
    stripes = stripes * (1 + 0.16 * smooth(2.0, 0.6, side))[..., None]
    lip = smooth(LIP + 0.7, LIP - 0.7, side)
    body = mix(mix(deep, rgb(P.RUBBER), smooth(LIP - 0.5, LIP + 0.6, side) * smooth(LIP + 2.2, LIP + 0.8, side)), stripes, lip)
    # The plate that covers the joint at each end, with its four bolts.
    plate = smooth(PLATE + 0.7, PLATE - 0.7, end)
    steel = mix(rgb("#767e9a"), rgb("#99a2ba"), 0.6 * smooth(0.40, 0.60, worn) + 0.4 * smooth(PLATE, 0, end))
    bolt = np.hypot(np.abs(end - PLATE / 2) - PLATE * 0.30, np.abs(wide - r["h"] / 2) - r["h"] * 0.31)
    steel = mix(steel, rgb(P.RUBBER), 0.7 * smooth(2.8, 1.8, bolt))
    steel = mix(steel, rgb(P.LIP), 0.8 * smooth(1.5, 0.7, np.hypot(np.abs(end - PLATE / 2) - PLATE * 0.30 + 0.5, np.abs(wide - r["h"] / 2) - r["h"] * 0.31 + 0.5)))
    steel = mix(steel, rgb(P.RUBBER), 0.6 * smooth(1.6, 0.6, PLATE - end))
    body = mix(body, lamped(steel, end - PLATE / 2, wide - r["h"] / 2), plate)
    sunk = -2.4 * smooth(LIP, LIP + 1.6, side) * (1 - plate) + 0.8 * lip
    return mix(colour, body, here), np.where(inside > 0, sunk, up)


def rails(x, y, hazards, colour, up):
    for h in hazards:
        colour, up = rail(x, y, h["rect"], colour, up)
    return colour, up
