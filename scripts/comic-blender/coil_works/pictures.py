"""The comic's pictures of the works (trails_end/pictures.py says how to read
this)."""
from .dots import dots

FULL = (2880, 720)
PICTURES = {"coilworks-floor": ("floor", FULL, 74), "coilworks-floor-hush": ("hush", (656, 100), 80), "coilworks-screen": ("screen", FULL, 74), "coilworks-screen-front": ("front", FULL, 74)}
CUT = {"coilworks-floor-hush": (1390, 170, 820, 125)}          # SCREEN_BARS in scenery/coilworks-places.ts
BENEATH = {"coilworks-screen-front": dots}
SOFT = {}
OPAQUE = ("coilworks-floor", "coilworks-screen")
