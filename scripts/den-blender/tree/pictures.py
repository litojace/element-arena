"""The Treehouse's pictures. The room is cut along the top beam and just above
the rug, so each band is kept as sharp as it is looked at."""
from pictures import Picture, Shade, places, window

AT = {name: window(place) for name, place in places("tree")["pictures"].items()}
EVERYTHING = ("room", "window")
STIRS = {name: Shade(6, 7, 5, 0.26) for name in ("leaves-tip", "leaves-fork", "leaves-twig", "ivy", "vines")}

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.75, EVERYTHING, True, 80),
    Picture("wall", AT["wall"], 1.25, EVERYTHING, True, 84),
    Picture("floor", AT["floor"], 1.0, EVERYTHING, True, 80),
    Picture("cloud", AT["cloud"], 1.25, ("cloud",), clouds=True),
    Picture("window", AT["window"], 1.25, ("window",)),
    *(Picture(name, AT[name], 1.3, (name,), shade=shade) for name, shade in STIRS.items()),
)
