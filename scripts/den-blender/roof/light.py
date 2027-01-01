"""Night on the roof: the moon from the upper left, the city's glow from
behind, and warm light only where a lamp hangs."""
import comickit  # noqa: F401
import model
from lamps import light
from lights import wide
from pictures import places
from room import EYE, FOCAL, HORIZON, floor

_PLACES = places("roof")


def _at(u, row, foot, toward_us=0.0):
    """The world's place that shows at (u, row), over the deck's row `foot`."""
    x, away = floor(u, foot)
    return x, away - toward_us, EYE - (row - HORIZON) / FOCAL * away


def night():
    wide("moonlight", (0.42, 0.74, -0.52), 1.75, "#c9cbff", 0.10)
    wide("sky-glow", (0.05, 0.60, -0.80), 1.05, "#b7a2e6", 1.2)
    wide("string-lights", (0.0, 0.42, -0.90), 0.85, "#ffcf94", 0.9)
    model.sky("#8c7fd0", 0.55)
    lamp, lantern = _PLACES["hutLamp"], _PLACES["lantern"]
    light(_at(lamp["x"], lamp["y"], 482, 0.22), 9, "#ffbf6a", 0.05)
    light(_at(lantern["x"], lantern["y"] + 4, 478, 0.1), 4, "#ffb45e", 0.05)
    cord, n = _PLACES["cord"], _PLACES["bulbs"]
    for k in range(0, n, 2):  # the string's bulbs, by twos
        u = cord["x0"] + (cord["x1"] - cord["x0"]) * (k + 1) / n
        light(_at(u, 160, 490), 7, "#ffc680", 0.25)
