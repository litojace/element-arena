"""The Space Deck's pictures. The room is cut at the top of the wall and just
above the pad; the plain ceiling and floor are kept less sharp. What floats
past the portholes and the two robots are pictures of their own."""
from pictures import Picture, places, window

AT = {name: window(place) for name, place in places("space")["pictures"].items()}

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.70, ("deck",), True, 80),
    Picture("wall", AT["wall"], 1.25, ("deck",), True, 84),
    Picture("floor", AT["floor"], 0.85, ("deck",), True, 80),
    Picture("world", AT["world"], 1.4, ("world",)),
    Picture("clouds", AT["clouds"], 1.2, ("clouds",), reaches=("left", "right")),
    Picture("ringed", AT["ringed"], 1.5, ("ringed",)),
    Picture("moon", AT["moon"], 1.5, ("moon",)),
    Picture("robot", AT["robot"], 1.5, ("robot",)),
    Picture("robot-arm", AT["robot-arm"], 1.5, ("robot-arm",)),
    Picture("bot", AT["bot"], 1.5, ("bot",)),
)
