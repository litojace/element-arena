"""Dressed marble, bronze and iron, and boxes of them placed in the game's
px: across, down the picture, and drawn height."""
import courtkit  # noqa: F401
import kit
from kinds import THING

from game_view import place

from . import palette as P


def marble(n=0):
    tone = (P.MARBLE, P.MARBLE_MID, P.MARBLE_LIT)[n % 3]
    return kit.hue(tone, second=P.MARBLE_LIT, mottle=0.10, grain=10, worn=0.35, vary=0.02)


def shaded(deep=False):
    """A face that is turned from the light: it gives a thing its height."""
    return kit.hue(P.SHADED_DEEP if deep else P.SHADED, second=P.SHADED_LIT, mottle=0.08, grain=9, worn=0.15, vary=0.03)


def bronze():
    return kit.hue(P.BRONZE, second=P.BRONZE_LIT, rough=0.4, metal=0.3, mottle=0.1, worn=0.45, vary=0)


def iron():
    return kit.hue(P.FRAME, second=P.FRAME_LIT, rough=0.5, mottle=0.1, worn=0.4, vary=0)


def slab(s, material, across, down, up, chamfer=0.02):
    """A box from px to px: `across` (left, right), `down` the picture (far,
    near), `up` (foot, top) in drawn px."""
    a, b = place(across[0], down[1], up[0]), place(across[1], down[0], up[1])
    s.use(material).box([(p + q) / 2 for p, q in zip(a, b)], [abs(q - p) for p, q in zip(a, b)], chamfer)


def stand(shape):
    return kit.stand(shape.mesh(), (0, 0, 0), index=THING)
