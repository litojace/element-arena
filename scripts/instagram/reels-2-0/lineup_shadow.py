"""The one soft shadow under each champion of the line-up (lineup-picture.py):
the game's own size, plane and fade (ground.ts, fighter-shadow.ts, through
lineup.ts's plan). It narrows and pales as its champion leaves the ground, and
goes with one that vanishes or leaves the picture.
"""
import numpy as np
from PIL import Image

# A shadow fades out as its champion's feet leave the top of the picture.
LEAVING = 60
COLOUR = (8, 31, 25)
# At this height (pixels) a shadow is this narrow, and this dark.
HIGH, NARROW, PALE = 195, 0.62, 0.5


def shadow(film, t, ground, plan):
    """The shadow of `film` (lineup_film.py) on its frame `t`, its ground at
    `ground` in the picture; None when nobody is seen over it."""
    up = min(film.lifts[t] / HIGH, 1)
    seen = min(max((ground - film.lifts[t]) / LEAVING, 0), 1)
    dark = seen * film.shown[t] * (1 - (1 - PALE) * up)
    if dark < 0.02:
        return None
    half = film.half * (1 - (1 - NARROW) * up)
    tall = half * plan["flat"]
    w, h = int(half) + 1, int(tall) + 1
    y, x = np.mgrid[-h : h + 1, -w : w + 1]
    r = np.minimum(np.hypot(x / half, y / tall), 1)
    shade = np.interp(r, np.linspace(0, 1, len(plan["shade"])), plan["shade"]) * dark
    picture = np.zeros((*r.shape, 4), np.uint8)
    picture[..., :3] = COLOUR
    picture[..., 3] = np.round(shade * 255)
    return Image.fromarray(picture, "RGBA")
