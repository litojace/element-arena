"""The comic's pictures of the skies (trails_end/pictures.py says how to read
this)."""

FULL, FORK = (2880, 720), (336, 336)
PICTURES = {"coilworks-far": ("storm", FULL, 74), "coilworks-far-clear": ("clear", FULL, 74), "coilworks-sky": ("town", FULL, 74), "coilworks-sky-out": ("town_out", FULL, 74), "coilworks-evening": ("evening", FULL, 74),
            "coilworks-fork-west": ("bolts", FORK, 84), "coilworks-fork-east": ("bolts", FORK, 84),
            "coilworks-sky-fork-west": ("bolts_near", FORK, 84), "coilworks-sky-fork-east": ("bolts_near", FORK, 84)}
# Each fork alone, to flare by turns: its box in the frame.
CUT = {"coilworks-fork-west": (260, 0, 420, 420), "coilworks-fork-east": (2800, 0, 420, 420), "coilworks-sky-fork-west": (350, 20, 420, 420), "coilworks-sky-fork-east": (2640, 20, 420, 420)}
SOFT = {"coilworks-far-soft": ("coilworks-far", 9), "coilworks-far-clear-soft": ("coilworks-far-clear", 9), "coilworks-sky-soft": ("coilworks-sky", 9), "coilworks-sky-out-soft": ("coilworks-sky-out", 9),
        **{f"{name}-soft": (name, 9) for name in CUT}}
# The west's forks are a deep blue round a white core (rendered, their glow is nearly white).
BLUE = ((0, "#3a6eff"), (60, "#407cff"), (130, "#609eff"), (200, "#b0d4ff"), (245, "#f0f8ff")), ((0, 1.55), (60, 1.45), (140, 1.10))
BURNING = {"coilworks-fork-west": BLUE, "coilworks-sky-fork-west": BLUE}
OPAQUE = tuple(name for name in PICTURES if name not in CUT)
