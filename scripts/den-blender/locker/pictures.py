"""The Locker Room's pictures. The room is cut where nothing shows it, at the
top of the wall and just above the mat; the plain ceiling and floor are kept
less sharp than the wall."""
from pictures import Picture, Shade, places, window

AT = {name: window(place) for name, place in places("locker")["pictures"].items()}

PICTURES = (
    Picture("ceiling", AT["ceiling"], 0.70, ("room",), True, 80),
    Picture("wall", AT["wall"], 1.25, ("room",), True, 84),
    Picture("floor", AT["floor"], 0.85, ("room",), True, 80),
    Picture("door", AT["door"], 1.5, ("door",), reaches=("right",)),
    Picture("jersey", AT["jersey"], 1.5, ("jersey",), shade=Shade(5, 5, 4, 0.30)),
)
