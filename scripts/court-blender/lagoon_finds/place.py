"""Building small things in px that are as long in every direction: across,
back from us, and straight up, from the spot a thing stands on."""
import courtkit  # noqa: F401
import numpy as np
from kinds import SOFT
from noise import rgb, smooth
from rock import sheet

import world_noise as wn
from camera import UNIT

from game_view import place

from . import palette as C

F = np.float32


class Spot:
    """A foot on the strip (the game's px) and the way from it to Blender."""

    def __init__(self, at):
        self.x, self.y = at["x"], at["y"]
        self.cx, self.cy, _ = place(self.x, self.y)

    def __call__(self, across, back=0.0, up=0.0):
        """One point, or arrays of them, as Blender's x, y, z."""
        return self.cx + np.asarray(across) / UNIT, self.cy + np.asarray(back) / UNIT, np.asarray(up) / UNIT

    def point(self, across, back=0.0, up=0.0):
        return tuple(float(v) for v in self(across, back, up))

    def skin(self, name, across, back, up, colour, **how):
        return sheet(name, *(np.asarray(a, F) for a in self(across, back, up)), colour, **how)


def rough(a, b, wide, seed, octaves=3):
    """Noise on a skin, -1 to 1, about `wide` px from swelling to swelling."""
    a, b = np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F))
    return 2 * wn.at(a / F(wide) + seed * F(7.3), b / F(wide), 1.0, 300 + seed % 50, octaves) - 1


def heap(spot, name, across, back, wide, deep, high, seed):
    """Sand drifted against a foot: highest in its middle, out to nothing."""
    t, r = np.meshgrid(np.linspace(0, 2 * np.pi, 72, endpoint=False), np.linspace(1, 0, 22))
    reach = 1 + 0.14 * np.sin(2 * t + seed) + 0.08 * np.sin(5 * t + 2.3 * seed)
    x, y = across + wide * r * reach * np.cos(t), back + deep * r * reach * np.sin(t)
    up = high * smooth(1, 0.15, r) * (1 + 0.12 * rough(x, y, 9, seed)) - 0.2
    colour = rgb(C.SAND) * (1 + 0.05 * rough(x, y, 5, seed + 3))[..., None]
    return spot.skin(name, x, y, up, colour, index=SOFT, around=True)
