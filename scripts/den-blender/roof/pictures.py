"""The Rooftop's pictures. The sky over the towers is soft, so it is kept the
least sharp; the roof is cut just above the rug."""
from pictures import Picture, places, window

AT = {name: window(place) for name, place in places("roof")["pictures"].items()}

PICTURES = (
    Picture("sky", AT["sky"], 0.70, ("roof",), True, 80),
    Picture("wall", AT["wall"], 1.25, ("roof",), True, 84),
    Picture("floor", AT["floor"], 0.85, ("roof",), True, 80),
    Picture("bolt", AT["bolt"], 1.25, ("bolt",)),
    Picture("neon-cat", AT["neon-cat"], 1.25, ("neon-cat",)),
    Picture("fan", AT["fan"], 1.5, ("fan",)),
    Picture("balloon", AT["balloon"], 1.5, ("balloon",), reaches=("bottom",)),
    Picture("tomatoes", AT["tomatoes"], 1.4, ("tomatoes",), reaches=("bottom",)),
    Picture("monstera", AT["monstera"], 1.4, ("monstera",), reaches=("left",)),
)
