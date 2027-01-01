"""The Dojo's pictures. The hall is cut in the great beam and just above the
mat; the plain ceiling and floor are kept less sharp than the wall."""
from pictures import Picture, Shade, places, window

AT = {name: window(place) for name, place in places("dojo")["pictures"].items()}
GARDEN = places("dojo")["garden"]
OPEN = window({"x": GARDEN["x0"], "y": GARDEN["y0"], "w": GARDEN["x1"] - GARDEN["x0"], "h": GARDEN["y1"] - GARDEN["y0"]})

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.70, ("room",), True, 80),
    Picture("wall", AT["wall"], 1.25, ("room",), True, 84),
    Picture("floor", AT["floor"], 0.85, ("room",), True, 80),
    Picture("lantern", AT["lantern"], 1.5, ("lantern",), shade=Shade(8, 9, 7, 0.26)),
    Picture("chime", AT["chime"], 1.5, ("chime",), shade=Shade(5, 5, 4, 0.22, OPEN)),
    Picture("petal", AT["petal"], 4.0, ("petal",)),
    Picture("petal-pale", AT["petal-pale"], 4.0, ("petal-pale",)),
)
