"""The Clubhouse's pictures. The room is cut where nothing shows it, at the
crown and just above the rug, so each band is kept as sharp as it is looked at."""
from pictures import Picture, Shade, places, window
from room import Window

from . import soft

AT = {name: window(place) for name, place in places("club")["pictures"].items()}
EVERYTHING = ("room", "window")
GLASS = Window(248, 500, 154, 310)

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.75, EVERYTHING, True, 80),
    Picture("wall", AT["wall"], 1.25, EVERYTHING, True, 84),
    Picture("floor", AT["floor"], 1.0, EVERYTHING, True, 80),
    Picture("cloud", AT["cloud"], 1.25, ("cloud",), clouds=True),
    Picture("window", AT["window"], 1.25, ("window",)),
    Picture("curtain-left", AT["curtain-left"], 1.4, ("curtain-left",), shade=Shade(9, 7, 6, 0.34, GLASS)),
    Picture("curtain-right", AT["curtain-right"], 1.4, ("curtain-right",), shade=Shade(9, 7, 6, 0.34, GLASS)),
    *(Picture("flag-" + name, AT["flag"], 1.5, ("flag-" + name,), shade=Shade(5, 6, 3.5, 0.26)) for name in soft.FLAGS),
    Picture("leaves", AT["leaves"], 1.0, ("leaves",)),
)
