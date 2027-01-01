"""The Beach Hut's pictures. The hut is cut in the great pole and just above
the mat; the plain ceiling and sand are kept less sharp than the wall."""
from pictures import Picture, Shade, places, window

_PLACES = places("beach")
AT = {name: window(place) for name, place in _PLACES["pictures"].items()}

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.70, ("room",), True, 78),
    Picture("wall", AT["wall"], 1.25, ("room",), True, 82),
    Picture("floor", AT["floor"], 0.85, ("room",), True, 78),
    Picture("isle", AT["isle"], 2.0, ("isle",)),
    Picture("crown", AT["crown"], 2.0, ("crown",)),
    Picture("boat", AT["boat"], 2.0, ("boat",)),
    Picture("cloud", AT["cloud"], 2.0, ("cloud",), clouds=True),
    Picture("sill", AT["sill"], 2.0, ("sill",)),
    Picture("tuft", AT["tuft"], 1.5, ("tuft",)),
    *(Picture(f"chime-{i}", AT[f"chime-{i}"], 2.0, (f"chime-{i}",), shade=Shade(6, 7, 3, 0.24)) for i in range(len(_PLACES["chimes"]))),
    Picture("ring", AT["ring"], 1.5, ("ring",), shade=Shade(8, 9, 6, 0.28)),
    Picture("flame", AT["flame"], 2.0, ("flame",)),
    Picture("crab", AT["crab"], 2.0, ("crab",)),
)
