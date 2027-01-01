"""The counter the fight is on: one great slab of warm white marble, oak to
either side of it, a thread of brass between; toward us it ends over the
cupboards, and far below lies the kitchen's floor."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import GROUND_Y

from . import palette as P
from .lace import doily
from .sugar import dusted
from .veins import veins

F = np.float32
BACK = 14            # where the wall's stone foot stands
FRONT = 902          # where the counter ends toward us
FLOOR = -204         # how low the kitchen's floor lies (drawn px)
SEAM = 7             # the brass strip beside the slab
PLANK = 46           # one stave of the oak, down the ground


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / GROUND_Y, wide, 500 + seed, octaves)


def stone(x, y):
    broad, mid = noise(x, y, 520, 30), noise(x, y, 150, 31)
    cloud = broad * 0.62 + mid * 0.38
    colour = np.broadcast_to(rgb(P.MARBLE), (*x.shape, 3)).astype(F)
    colour = mix(colour, rgb(P.MARBLE_LIT), 0.45 * smooth(0.50, 0.66, cloud))
    colour = mix(colour, rgb(P.MARBLE_COOL), 0.34 * smooth(0.50, 0.34, cloud))
    colour = mix(colour, rgb(P.MARBLE_WARM), 0.22 * smooth(0.54, 0.72, noise(x, y, 380, 32)))
    return veins(x, y, colour, noise)


# One window in the left wall throws its light round the middle: two panes by
# two, every bar straight, leaning the way the sun makes every shade here lie.
PANES, ROWS, LEAN = ((400, 787), (813, 1200)), ((262, 438), (462, 638)), 0.08 / 0.42
SOFT = 8             # px over which each edge fades


def sunlit(x, y):
    """How much of the window's sun falls on each point."""
    down = y - (x - 800) * LEAN
    edge = lambda lo, hi, v: smooth(lo - SOFT, lo + SOFT, v) * smooth(hi + SOFT, hi - SOFT, v)
    return sum(edge(a, b, x) for a, b in PANES) * sum(edge(a, b, down) for a, b in ROWS)


def boards(x, y):
    """Butcher's block: staves glued side by side, each its own piece of oak."""
    row = np.floor(y / PLANK)
    roll = lambda k, i=0: np.modf(np.abs(np.sin(row * 127.1 + i * 311.7 + k * 74.7) * 43758.5453))[0]
    length = 300 + 160 * roll(1)
    col = np.floor((x + 400 * roll(2)) / length)
    tone = roll(3, col)
    grain = wn.at(x / 9, y + 40 * tone, 7, 540, 4)
    flame = wn.at(x / 5, y + 90 * tone, 34, 541, 3)
    colour = mix(rgb(P.OAK), rgb(P.OAK_LIT), 0.9 * smooth(0.35, 0.95, tone))
    colour = mix(colour, rgb(P.OAK_DARK), 0.45 * smooth(0.35, 0, tone) + 0.30 * smooth(0.52, 0.72, grain) + 0.20 * smooth(0.54, 0.62, flame))
    side = np.minimum(y - row * PLANK, (row + 1) * PLANK - y)
    at = (x + 400 * roll(2)) - col * length
    end = np.minimum(at, length - at)
    return mix(colour, rgb("#7a5230"), 0.55 * smooth(1.6, 0.5, np.minimum(side, end)))


def brass_strip(colour, out):
    """`out`: px from the strip's middle line."""
    strip = mix(rgb(P.BRASS), rgb(P.BRASS_LIT), smooth(0.5, -1.6, out))
    strip = mix(strip, rgb(P.BRASS_DARK), 0.6 * smooth(1.0, 3.0, out))
    return mix(colour, strip, smooth(SEAM / 2, SEAM / 2 - 1, np.abs(out)))


def tiled(x, y):
    """The kitchen's floor far below: cream and mint, laid square."""
    wide = 88
    odd = (np.floor(x / wide) + np.floor(y / (wide * GROUND_Y))) % 2
    u, v = x / wide, y / (wide * GROUND_Y)
    near = np.minimum(np.abs(u - np.round(u)) * wide, np.abs(v - np.round(v)) * wide)
    colour = np.where(odd[..., None] > 0, rgb("#a9d3c5"), rgb("#ead9c0"))
    return mix(colour, rgb("#c9bba6"), 0.8 * smooth(2.0, 0.8, near))


def heat(x, y, hazards, colour, up):
    """Round each burner the stone is a little toasted, as far as its flames
    reach (stove.py lays a hairline along that edge); the pan is sunk in."""
    for h in hazards:
        out = np.hypot(x - h["x"], y - h["y"])
        colour = mix(colour, rgb(P.HEAT), 0.30 * smooth(h["radius"], h["radius"] - 3, out))
        pan = np.hypot(x - h["x"], (y - h["y"]) / GROUND_Y)
        up = np.where(pan < h["radius"] - 7, -9.0, up)
    return colour, up


def lie(x, y, layout, dressed):
    x, y = x.astype(F), y.astype(F)
    up = np.zeros_like(x)
    colour = dusted(x, y, stone(x, y), noise)
    if dressed:
        colour = doily(x, y, colour)
        colour, up = heat(x, y, layout["hazards"], colour, up)
    sun = sunlit(x, y)[..., None]
    colour = colour * (1 + sun * (np.array((0.062, 0.050, 0.028), F)) - (1 - sun) * np.array((0.012, 0.014, 0.008), F))
    for edge, side in ((0, -1), (1600, 1)):
        beside = (x - edge) * side
        colour = np.where((beside > 0)[..., None], boards(x, y), colour)
        colour = brass_strip(colour, beside - SEAM / 2)
    below = y > FRONT - 12
    return np.where(below, FLOOR, up), np.where(below[..., None], tiled(x, y - FRONT), colour)
