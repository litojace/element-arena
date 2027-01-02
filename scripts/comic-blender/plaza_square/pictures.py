"""The comic's pictures of the Plaza's square (trails_end/pictures.py says how
to read this)."""

from .rings import near_water

FULL = (2880, 720)
PICTURES = {
    "fountain-sky": ("far", FULL, 74), "fountain-square": ("evening", FULL, 74), "fountain-tiers": ("tiers", (784, 784), 82),
    "plaza-night-sky": ("night_far", FULL, 74), "plaza-night-square": ("night", FULL, 74), "plaza-night-tiers": ("night_tiers", (784, 784), 82),
    "plaza-gate": ("gate", (744, 720), 80), "plaza-ice-slide": ("slide", (864, 720), 80), "plaza-pond-near": ("evening+pond", (728, 238), 80),
    "fountain-bench": ("bench", (583, 280), 84),
}
CUT = {"plaza-ice-slide": (2560, 260, 660, 550), "plaza-pond-near": (2640, 640, 520, 170)}   # (the others are rendered in their own --window)
SHADOW = {"fountain-bench": (0.5, 0.88, 0.44, 0.05)}
FINISH = {"plaza-pond-near": near_water}
SOFT = {}
OPAQUE = ("fountain-sky", "plaza-night-sky")
