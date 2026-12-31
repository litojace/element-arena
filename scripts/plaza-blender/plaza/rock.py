"""The Plaza's boulders: weathered stone, moss on what faces the sky."""
import plazakit  # noqa: F401
import kit
import nature
from game_view import UNIT

from . import palette as P
from .standing import on_the_ground


def rock(key):
    """`rock:<seed>:<width>`, its foot at the anchor; a smaller one leans on it."""
    _, seed, wide = key.split(":")
    w, n = float(wide) / UNIT, int(seed)
    stone = kit.hue(P.BANK[n % len(P.BANK)], second="#9d998c", mottle=0.12, grain=8, bump=0.5, worn=0.35, moss=P.MOSS, mossy=0.5, vary=0)
    on_the_ground(nature.stone("rock", n, stone, w * 0.80, w * 0.44, 4, 0.30), w * 0.28, -w * 0.06)
    on_the_ground(nature.stone("rocklet", n + 40, stone, w * 0.34, w * 0.24, 3, 0.25), w * 0.13, w * 0.33)
