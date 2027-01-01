"""The comic's pictures of two walls in Inkwell Gardens (trails_end/pictures.py
says how to read this)."""

PICTURES = {"gardens-workshop": ("workshop", (2880, 720), 74), "gardens-doorway": ("doorway", (2880, 720), 74),
            "gardens-doorway-lit": ("door_light", (1280, 720), 78)}
LIT = {"door_light": ("doorway_lit", "doorway")}  # lamplight.py
CUT = {"gardens-doorway-lit": (1000, 0, 1600, 900)}  # DOORWAY_LIGHT, scenery/gardens-lights.ts
GOLDEN = 0.85
SOFT = {}
OPAQUE = ("gardens-workshop", "gardens-doorway")
