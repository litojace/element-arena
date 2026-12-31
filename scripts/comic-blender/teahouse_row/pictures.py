"""The comic's pictures of Teahouse Row (trails_end/pictures.py says how to read
this). `gardens-row-lamp-own`, the lantern set down, stays the game's drawing."""

PICTURES = {"gardens-row-far": ("far", (2880, 720), 72), "gardens-row": ("row", (2880, 720), 74),
            "gardens-row-strays": ("strays", (912, 368), 78), "gardens-row-lit": ("all_light", (2880, 531), 74),
            "gardens-row-window": ("window_light", (944, 576), 76), "gardens-row-lamp": ("lamp_light", (1056, 560), 76)}
LIT = {"strays": ("strayed", "row"), "all_light": ("lit", "row"), "window_light": ("window", "row"), "lamp_light": ("set_down", "strayed")}  # lamplight.py
CUT = {"gardens-row-strays": (985, 320, 1140, 460), "gardens-row-lit": (0, 180, 3600, 664),
       "gardens-row-window": (1520, 180, 1180, 720), "gardens-row-lamp": (560, 200, 1320, 700)}  # scenery/gardens-lights.ts
GOLDEN = 0.85
SOFT = {}
OPAQUE = ("gardens-row-far",)
