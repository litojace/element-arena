"""The comic's pictures of the whole garden (trails_end/pictures.py says how
to read this); the close path behind the friends is its soft copies."""

PICTURES = {"gardens-far": ("far", (2880, 720), 72), "gardens-wide": ("wide", (2880, 720), 74),
            "gardens-wide-near": ("near_light", (2880, 506), 74), "gardens-wide-middle": ("middle_light", (2484, 344), 74), "gardens-wide-last": ("last_light", (916, 168), 76)}
LIT = {"near_light": ("near", "wide"), "middle_light": ("middle", "wide"), "last_light": ("last", "wide")}  # lamplight.py
CUT = {"gardens-wide-near": (0, 268, 3600, 632), "gardens-wide-middle": (270, 244, 3105, 430), "gardens-wide-last": (1250, 200, 1145, 210)}  # WIDE_LIGHTS, scenery/gardens-lights.ts
GOLDEN = 0.85
SOFT = {"gardens-far-soft": ("gardens-far", 14), "gardens-wide-soft": ("gardens-wide", 9)}
OPAQUE = ("gardens-far", "gardens-far-soft")
