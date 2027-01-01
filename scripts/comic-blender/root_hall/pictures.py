"""The comic's pictures of the hall (trails_end/pictures.py says how to read
this)."""
FULL, HALF = (2880, 720), (1440, 360)
PICTURES = {"roots-hall": ("hall", FULL, 74), "roots-hall-then": ("then", FULL, 74), "roots-shade": ("shade", HALF, 78)}
SHADE = {"shade": ("hall", "cast")}
OPAQUE = ("roots-hall", "roots-hall-then")
# An old picture's colors, dark to light (scenery/paint/roots-then.ts FADED).
FADED = {"roots-hall-then": ((0.0, (30, 34, 24)), (0.24, (74, 78, 48)), (0.48, (158, 132, 84)), (0.85, (244, 224, 176)))}
