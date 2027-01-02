"""The comic's pictures of the south side (trails_end/pictures.py says how to
read this)."""

FULL = (2880, 720)
PICTURES = {"ring-south": ("far", FULL, 70), "ring-stair": ("deck", FULL, 74), "ring-deck-close": ("deck_close", (1440, 360), 80)}
SOFT = {"ring-south-soft": ("ring-south", 9), "ring-deck-close": ("ring-deck-close", 9)}      # that one is only ever out of focus
OPAQUE = ("ring-south", "ring-south-soft")
