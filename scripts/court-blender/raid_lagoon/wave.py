"""The great wave that stands on the horizon behind the castle: one clear
crest, light through its top, foam on its lip. It never comes."""
import courtkit  # noqa: F401
import numpy as np
from kinds import SOFT
from noise import mix, rgb, smooth
from raid_coliseum.ground import noise
from rock import sheet

from game_view import DOWN, UP

from . import palette as P
from . import plan

F = np.float32


def crest(x):
    """How high it stands, px: a long back on its left, a steeper fall right."""
    c = plan.CREST
    d = (x - c["at"]) / np.where(x < c["at"], c["left"], c["right"])
    swell = 0.10 * (noise(x, np.zeros_like(x), 150, 60, 3) - 0.5)
    return c["high"] * (1 - np.clip(np.abs(d), 0, 1) ** 1.7) ** 1.9 * (1 + swell)


def face(x, t, high):
    """Its colors: deep at the foot, lit through near the top, and the lip that
    has begun to fall, hanging lowest in the middle."""
    colour = mix(rgb(P.WAVE_FOOT), rgb(P.WAVE_FACE), smooth(0, 0.40, t))
    colour = mix(colour, rgb(P.WAVE_LIT), smooth(0.34, 0.80, t))
    # Water drawn up the face, in threads that bend toward the crest.
    thread = noise(x + 130 * t * np.tanh((plan.CREST["at"] - x) / 300), 46 * t, 15, 61)
    colour = colour * (1 + 0.30 * (thread - 0.5))[..., None]
    colour = mix(colour, rgb(P.FOAM), 0.55 * smooth(0.60, 0.70, thread) * smooth(0.80, 0.25, t))
    # It breaks from the right: there the lip has come down furthest.
    c = plan.CREST
    come = smooth(c["at"] - 0.35 * c["left"], c["at"] + 0.45 * c["right"], x)
    falls = (0.05 + 0.40 * come) * smooth(0.10, 0.45, high / c["high"]) + 0.02
    ragged = 0.9 * falls * (noise(x, np.zeros_like(x), 16, 62) + noise(x, np.zeros_like(x), 48, 64) - 1)
    lip = 1 - falls + ragged
    shade = smooth(lip - 0.16, lip - 0.01, t) * (t < lip)
    colour = colour * (1 - 0.26 * shade)[..., None]
    # The falling water hangs in curtains, aqua where it is thin.
    hung = smooth(0.40, 0.62, noise(x, 20 * t, 11, 65))
    white = mix(mix(rgb(P.WAVE_LIT), rgb(P.FOAM), hung), rgb(P.FOAM), smooth(0.90, 0.97, t))
    colour = mix(colour, white, smooth(lip - 0.008, lip + 0.008, t))
    foot = smooth(0.09, 0.03, t + 0.12 * (noise(x, 60 * t, 40, 63) - 0.5))
    colour = mix(colour, rgb(P.FOAM), 0.85 * foot)
    # Out along the horizon it sinks into the swell.
    return mix(rgb(P.SEA_FAR), colour, smooth(8, 44, high))


def build():
    c = plan.CREST
    x, t = np.meshgrid(np.arange(c["at"] - c["left"], c["at"] + c["right"], 4, F), np.linspace(0, 1, 90, dtype=F))
    high = crest(x)
    sheet("wave", x / 100, np.full_like(x, -plan.HORIZON / DOWN), (high * t - 4 * (1 - t)) / UP, face(x, t, high), SOFT)
