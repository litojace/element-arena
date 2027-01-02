"""What the sea brought in: a striped conch, a fan of a scallop, a starfish."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as C
from .place import rough

TAU = 2 * np.pi


def conch(spot, across, back, long, turn, seed=3):
    """A spiral shell on its side, its point away along `turn`, mouth to us."""
    turns, rows = 5.2, 300
    t, a = np.meshgrid(np.linspace(0, 1, rows), np.linspace(0, TAU, 40, endpoint=False), indexing="ij")
    grow = 0.13 + 0.87 * t ** 1.5
    round_ = TAU * turns * t
    whorl, off = 0.165 * long * grow, 0.135 * long * grow
    axis = long * (0.80 * (1 - t) ** 0.8 - 0.30)
    # A shoulder with knobs on it, as a conch has.
    out = whorl * (1 + 0.16 * np.exp(-((a - 2.1) / 0.45) ** 2) * (0.6 + 0.4 * np.cos(9 * round_)))
    r, along = off + out * np.cos(a), axis + 1.15 * out * np.sin(a)
    x, y, z = along, r * np.cos(round_), r * np.sin(round_)
    stripe = smooth(0.25, 0.75, np.sin(4 * a + 0.6 * np.sin(5 * round_)) * 0.5 + 0.5)
    colour = mix(rgb(C.CONCH), rgb(C.CONCH_STRIPE), 0.85 * stripe * smooth(0.02, 0.2, t))
    colour = mix(colour, rgb(C.CONCH_LIP), smooth(0.975, 1.0, t))
    cos, sin = np.cos(turn), np.sin(turn)
    lift = 0.15 * long
    return spot.skin("conch", across + x * cos - y * sin, back + x * sin + y * cos, lift + z, colour, around=True)


def scallop(spot, across, back, wide, tilt, seed=5):
    """A fan standing in the sand, leaning back: ribs, bands, a shining swell."""
    ribs = 11
    u, v = np.meshgrid(np.linspace(-1.32, 1.32, 220), np.linspace(0, 1, 90))
    rib = np.cos(u / 1.32 * np.pi * ribs)
    edge = 1 + 0.035 * rib - 0.10 * np.abs(u / 1.32) ** 3
    far = wide * 0.56 * v * edge
    swell = wide * 0.20 * np.sin(np.pi * np.clip(v * 0.94 + 0.06, 0, 1) ** 0.8) * np.cos(u * 0.95) + wide * 0.020 * rib * smooth(0.06, 0.35, v)
    a, b = far * np.sin(u), far * np.cos(u)
    bands = smooth(0.45, 0.9, np.sin(v * 21 + 0.5 * rough(u * 20, v * 20, 9, seed)) * 0.5 + 0.5)
    colour = mix(rgb(C.FAN_DEEP), rgb(C.FAN), smooth(0.05, 0.75, v))
    colour = mix(colour, rgb(C.FAN_BAND), 0.75 * bands * smooth(0.15, 0.3, v))
    colour = mix(colour, rgb(C.FAN_DEEP), 0.45 * smooth(-0.2, -0.9, rib) * smooth(0.1, 0.4, v))
    colour = mix(colour, rgb("#ffffff"), 0.6 * smooth(0.985, 1.0, v))
    lean, stand = np.cos(tilt), np.sin(tilt)
    y, z = b * lean - swell * stand, b * stand + swell * lean
    spot.skin("scallop", across + a, back + y, z - 2, colour)
    # The two ears beside its hinge.
    e, f = np.meshgrid(np.linspace(-1, 1, 30), np.linspace(0, 1, 8))
    ear = wide * 0.17 * e, wide * 0.15 * f * (0.75 + 0.25 * np.abs(e))
    spot.skin("ears", across + ear[0], back + ear[1] * lean - 2.5, ear[1] * stand, np.broadcast_to(rgb(C.FAN_BAND), (*e.shape, 3)) * (1 - 0.16 * (np.sin(e * 22) > 0.3))[..., None])


def starfish(spot, across, back, reach, turn, seed=7):
    """Five plump arms, one of them curled up at its end, and a bumpy back."""
    t, v = np.meshgrid(np.linspace(0, TAU, 300, endpoint=False), np.linspace(1, 0, 46))
    arm = np.round(t / (TAU / 5)) % 5
    off = (t + TAU / 10) % (TAU / 5) - TAU / 10
    out = reach / np.maximum(np.cos(off) + 2.3 * np.abs(np.sin(off)), 1e-3) ** 0.86
    far = v * out
    beside = np.abs(far * np.sin(off))
    thick = reach * 0.24 * (1 - 0.55 * np.clip(far / reach, 0, 1))
    up = thick * np.sqrt(np.clip(1 - v ** 3, 0, 1)) + 0.4
    curled = (arm == 1) * smooth(0.45, 1.0, far / reach)
    # Rows of pale grains down each arm and along its sides.
    along = far * np.cos(off)
    grain = smooth(0.35, 0.8, np.cos(along * TAU / 3.4) * 0.5 + 0.5) * smooth(1.25, 0.5, np.minimum(beside, np.abs(beside - 2.6)) * 1.0) * (v < 0.9)
    up = up + 0.75 * grain + 0.3 * rough(far * np.cos(t), far * np.sin(t), 4, seed)
    colour = mix(rgb(C.STAR), rgb(C.STAR_DEEP), 0.75 * smooth(0.72, 1.0, v))
    colour = mix(colour, rgb(C.STAR_DOT), 0.85 * grain)
    way = t + turn + 0.6 * curled ** 1.5
    return spot.skin("starfish", across + far * np.cos(way), back + far * np.sin(way), up + reach * 0.10 * curled ** 1.6, colour, around=True)
