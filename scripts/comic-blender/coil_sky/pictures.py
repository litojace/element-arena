"""The comic's pictures of the skies (trails_end/pictures.py says how to read
this)."""

FULL = (2880, 720)
PICTURES = {"coilworks-far": ("storm", FULL, 74), "coilworks-far-clear": ("clear", FULL, 74), "coilworks-sky": ("town", FULL, 74), "coilworks-sky-out": ("town_out", FULL, 74), "coilworks-evening": ("evening", FULL, 74)}
SOFT = {"coilworks-far-soft": ("storm", 9), "coilworks-far-clear-soft": ("clear", 9), "coilworks-sky-soft": ("town", 9), "coilworks-sky-out-soft": ("town_out", 9)}
OPAQUE = tuple(PICTURES)
