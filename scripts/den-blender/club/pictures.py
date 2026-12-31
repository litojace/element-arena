"""The Clubhouse's pictures. The room is cut where nothing shows it, at the
crown and just above the rug, so each band is kept as sharp as it is looked at."""
from pictures import Picture, Shade
from room import Window

from . import soft

LEFT, RIGHT, TOP, FOOT = -400, 2000, -300, 1000  # all a stage can show (docs/lobby-dens.md)
EVERYTHING = ("room", "window")
GLASS = Window(248, 500, 154, 310)
_u = 940
_row = soft.cord_at(_u)

PICTURES = (
    Picture("ceiling", Window(LEFT, RIGHT, TOP, 62), 0.75, EVERYTHING, True, 80),
    Picture("wall", Window(LEFT, RIGHT, 60, 500), 1.25, EVERYTHING, True, 84),
    Picture("floor", Window(LEFT, RIGHT, 498, FOOT), 1.0, EVERYTHING, True, 80),
    Picture("cloud", Window(372, 468, 150, 198), 1.25, ("cloud",), clouds=True),
    Picture("window", Window(166, 582, 98, 348), 1.25, ("window",)),
    Picture("curtain-left", Window(180, 324, 100, 368), 1.4, ("curtain-left",), shade=Shade(9, 7, 6, 0.34, GLASS)),
    Picture("curtain-right", Window(434, 578, 100, 368), 1.4, ("curtain-right",), shade=Shade(9, 7, 6, 0.34, GLASS)),
    *(Picture("flag-" + name, Window(_u - 28, _u + 36, round(_row) - 7, round(_row) + 61), 1.5, ("flag-" + name,), shade=Shade(5, 6, 3.5, 0.26)) for name in soft.FLAGS),
    Picture("leaves", Window(1752, 2000, 176, 470), 1.0, ("leaves",)),
)
