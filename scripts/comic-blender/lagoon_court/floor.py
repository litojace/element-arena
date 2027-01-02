"""The floor of Crabalot's court: clean damp sand with the great shell he drew
in it (court-blender/raid_lagoon/drawn.py)."""
import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from drifts import Drifts

from . import kingdom  # noqa: F401
from raid_lagoon import drawn
from raid_lagoon import palette as P

F = np.float32
MIDDLE, TIMES = (0.0, 7.85), 1.42  # the shell's middle, and how much larger than in the fight
WIDE = 2.0 * TIMES                 # how far out its coil reaches
DUG = 0.016
LIT = np.array([1.05, 1.14, 0.98], F)  # the low sun is orange enough: his sand stays honey


def shell(x, y, slant):
    """Where the shell's lines run, 0 to 1, each `slant` px deeper toward us than
    it is across: seen low over the ground it would be too thin to see."""
    u, v = (x - MIDDLE[0]) * 100 / TIMES, (MIDDLE[1] - y) * 100 / TIMES
    return np.maximum.reduce([drawn.nautilus(u, v + off) for off in (-slant, 0, slant)])


class Floor(Drifts):
    def __init__(self, slant=4.5, **how):
        super().__init__(bare=(*MIDDLE, WIDE), **how)
        self.slant = slant

    def lines(self, k):
        """The shell, a little worn here and there."""
        return shell(k.x, k.y, self.slant) * (1 - 0.45 * smooth(0.52, 0.70, k.mid))

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        level = 0.005 * self.ripple(k) * smooth(24, 9, k.y) - DUG * self.lines(k)
        return np.maximum(super().heights(k.x, k.y, k), level).astype(F)

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        heaped = smooth(0.012, 0.06, super().heights(k.x, k.y, k))
        colour = mix(rgb(P.FLOOR), rgb(P.FLOOR_DAMP), smooth(0.34, 0.66, k.wide))
        colour = mix(colour, rgb(P.BEACH_DAMP), 0.45 * smooth(0.45, 0.70, k.bank))
        colour = mix(colour, rgb(P.DRAWN), 0.72 * self.lines(k))
        colour = mix(colour, mix(rgb(P.BEACH), rgb(P.BEACH_DAMP), smooth(0.45, 0.75, k.mid)), heaped)
        grain = wn.at(k.x, k.y, 0.07, 409, 3)
        colour = colour * LIT * (0.94 + 0.08 * self.ripple(k)[..., None]) * (0.93 + 0.14 * grain[..., None])
        return np.clip(colour, 0, 1).astype(F), np.ones(k.x.shape, F)
