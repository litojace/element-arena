"""The comic's pictures of the decks (trails_end/pictures.py says how to read
this)."""

FULL, COIL = (2880, 720), (720, 720)
PICTURES = {"ring-lower": ("lower", FULL, 74), "ring-top": ("top", FULL, 74), "ring-top-live": ("top_live", FULL, 78), "ring-lever": ("lever", (368, 720), 82),
            "ring-coil": ("coil_live", COIL, 82), "ring-coil-still": ("coil_still", COIL, 82), "ring-cap": ("cap", (2880, 72), 78)}
LIT = {"top_live": ("live", "top")}                         # lamplight.py
CUT = {"ring-lever": (0, 0, 460, 900), "ring-coil": (0, 0, 900, 900), "ring-coil-still": (0, 0, 900, 900), "ring-cap": (0, 810, 3600, 90)}
SOFT = {"ring-lower-soft": ("ring-lower", 9), "ring-top-soft": ("ring-top", 9)}
OPAQUE = ()
