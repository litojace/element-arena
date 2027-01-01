"""The Snow Cabin's pictures. The room is cut along the first cross log and
just above the rug, so each band is kept as sharp as it is looked at."""
from pictures import Picture, Shade, places, window

AT = {name: window(place) for name, place in places("cabin")["pictures"].items()}
EVERYTHING = ("room", "window")
MITTENS = ("mitten-red", "mitten-cream", "mitten-gold", "mitten-green")

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.75, EVERYTHING, True, 80),
    Picture("wall", AT["wall"], 1.25, EVERYTHING, True, 84),
    Picture("floor", AT["floor"], 0.9, EVERYTHING, True, 80),
    Picture("window", AT["window"], 1.25, ("window",)),
    Picture("logs", AT["logs"], 1.3, ("logs",)),
    *(Picture(f"flame-{k}", AT[f"flame-{k}"], 1.1, (f"flame-{k}",)) for k in range(3)),
    *(Picture(name, AT[name], 1.5, (name,), shade=Shade(6, 7, 5, 0.26)) for name in MITTENS),
    Picture("cat", AT["cat"], 1.5, ("cat",), shade=Shade(1, 4, 3, 0.30)),
)
