"""The comic's pictures of the Plaza's square (trails_end/pictures.py says how
to read this)."""

from .rings import near_water

FULL = (2880, 720)
PICTURES = {
    "fountain-sky": ("far", FULL, 74), "fountain-square": ("evening", FULL, 74), "fountain-tiers": ("tiers", (784, 784), 82),
    "plaza-night-sky": ("night_far", FULL, 74), "plaza-night-square": ("night", FULL, 74), "plaza-night-tiers": ("night_tiers", (784, 784), 82),
    "plaza-gate": ("gate", (744, 720), 80), "plaza-ice-slide": ("slide", (864, 720), 80), "plaza-pond-near": ("pond", (728, 210), 80),
    "fountain-bench": ("bench", (460, 280), 84),
}
TIERS = (1520, 184, 560, 560)            # the boxes of backdrops/plaza-fountain.ts
CUT = {"fountain-tiers": TIERS, "plaza-night-tiers": TIERS, "plaza-gate": (440, 212, 620, 600), "plaza-ice-slide": (2560, 260, 660, 550), "plaza-pond-near": (2640, 640, 520, 150), "fountain-bench": (1642, 632, 316, 192)}
SHADOW = {"fountain-bench": (0.5, 0.88, 0.44, 0.05)}
FINISH = {"plaza-pond-near": near_water}
SOFT = {}
OPAQUE = ("fountain-sky", "plaza-night-sky")
