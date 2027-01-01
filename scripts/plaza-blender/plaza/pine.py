"""The Plaza's pines, whole in one picture: they don't sway."""
import plazakit  # noqa: F401
import kit
from game_view import DOWN, UNIT, UP
from kinds import LITTLE, THING
from plants import conifer

from . import palette as P
from .cutting import above

TALL = 1.42   # its height to its width, in px of drawn height
HALF = 0.30   # half its width to its height, before it is stretched to its box


def pine(key):
    """`pine:<width>:<seed>`, its foot at the anchor."""
    _, wide, seed = key.split(":")
    w = float(wide)
    size = w * 0.98 / 2 / HALF / UNIT
    wood, needles = conifer.pine(int(seed), HALF, P.GREENS["pine"])
    at = (0, w * 0.07 / DOWN, 0)
    for mesh, index in ((above(wood, 0.0), THING), (needles, LITTLE)):
        kit.stand(mesh, at, (size, size * 0.80, w * TALL / UP), index=index)
