"""The comic's pictures of the stop (trails_end/pictures.py says how to read
this)."""
from .tram import BOX

FULL = (2880, 720)
PICTURES = {"coilworks-stop": ("stop", FULL, 74), "coilworks-platform": ("platform", FULL, 74), "coilworks-rail": ("rail", FULL, 76), "coilworks-tram": ("tram", (1180, 480), 78)}
CUT = {"coilworks-tram": BOX}
SOFT = {}
OPAQUE = ()
