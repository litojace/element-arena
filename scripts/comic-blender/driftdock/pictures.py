"""The comic's pictures the boardwalk makes (trails_end/pictures.py says how
to read this). The Echoes sit in the bakery's boat, so the boat is a picture
of its own too, laid over them where the backdrop's box says."""

PICTURES = {
    "shallows-dock": ("mid", (2880, 720), 72),
    "shallows-roof-boat": ("roof_boat", (320, 128), 84),
    "shallows-sill": ("sill", (688, 720), 84),
    "shallows-dock-end": ("end", (2880, 720), 72),
}
CUT = {"shallows-roof-boat": (2244, 70, 400, 160), "shallows-sill": (0, 0, 860, 900)}  # their boxes in backdrops/shallows.ts
SOFT = {"shallows-dock-soft": ("shallows-dock", 9)}
OPAQUE = ()
# Whatever lies under the planks, sand or water, is in their shade: from row
# to row, how dark, and until where across.
UNDER = {"shallows-dock": (850, 900, 0.62), "shallows-dock-end": (850, 896, 0.62, 1990)}
# The corner post's on the sand.
SHADOW = {"shallows-dock-end": (0.5575, 0.9835, 0.016, 0.0065)}
