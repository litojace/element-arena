"""The comic's pictures of the Plaza's square (trails_end/pictures.py says how
to read this)."""

FULL = (2880, 720)
PICTURES = {
    "fountain-sky": ("far", FULL, 74), "fountain-square": ("evening", FULL, 74), "fountain-tiers": ("tiers", (784, 784), 82),
    "plaza-night-sky": ("night_far", FULL, 74), "plaza-night-square": ("night", FULL, 74), "plaza-night-tiers": ("night_tiers", (784, 784), 82),
}
CUT = {name: (1520, 184, 560, 560) for name in ("fountain-tiers", "plaza-night-tiers")}   # backdrops/plaza-fountain.ts TIERS
SOFT = {}
OPAQUE = ("fountain-sky", "plaza-night-sky")
