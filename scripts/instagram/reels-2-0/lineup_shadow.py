"""The one soft shadow under each champion of the line-up (lineup-picture.py):
the game's own size, plane and fade (ground.ts, fighter-shadow.ts, through
lineup.ts's plan). It narrows and pales as its champion leaves the ground, and
goes with one that vanishes.
"""
import numpy as np
from PIL import Image

# A shadow fades out as its champion's feet leave the top of the picture.
LEAVING = 60
COLOUR = (8, 31, 25)
# At this height (pixels) a shadow is this narrow, and this dark.
HIGH, NARROW, PALE = 220, 0.62, 0.5
# A row of a champion's own body, not a snowflake or a puff of dust.
SOLID, ACROSS = 0.6, 30


class Shadows:
    def __init__(self, out, plan):
        self.out, self.plan, self.films = out, plan, {}

    def film(self, champion):
        """How high its feet are, and how much of it shows, frame by frame."""
        if champion["id"] not in self.films:
            ground = self.plan["cell"]["feet"] + champion["drop"]
            half = champion["shadow"]
            lifts, shown = [], []
            for t in range(self.plan["filmed"]):
                with Image.open(f"{self.out}/lineup/{champion['id']}-{t:04d}.png") as im:
                    alpha = np.asarray(im.convert("RGBA"))[:, :, 3] / 255
                middle = alpha.shape[1] // 2
                body = alpha[:, round(middle - half) : round(middle + half)]
                strength = np.percentile(body[body > 0.02], 90) if (body > 0.02).any() else 0
                rows = np.flatnonzero((body > SOLID * strength).sum(axis=1) >= ACROSS) if strength > 0.05 else []
                shown.append(strength)
                lifts.append(max(0, ground - rows[-1]) if len(rows) else (lifts[-1] if lifts else 0))
            # A smoothed height: feet are measured to the pixel, a shadow glides.
            padded = np.pad(lifts, 1, mode="edge")
            self.films[champion["id"]] = (np.convolve(padded, [0.25, 0.5, 0.25], "valid"), shown)
        return self.films[champion["id"]]

    def under(self, champion, t, ground):
        """Its shadow on frame `t` of its film, its ground at `ground` in the
        picture; None when nobody is seen over it."""
        lifts, shown = self.film(champion)
        up = min(lifts[t] / HIGH, 1)
        seen = min(max((ground - lifts[t]) / LEAVING, 0), 1)
        dark = seen * shown[t] * (1 - (1 - PALE) * up)
        if dark < 0.02:
            return None
        return self.draw(champion["shadow"] * (1 - (1 - NARROW) * up), dark)

    def draw(self, half, dark):
        tall = half * self.plan["flat"]
        w, h = int(half) + 1, int(tall) + 1
        y, x = np.mgrid[-h : h + 1, -w : w + 1]
        r = np.minimum(np.hypot(x / half, y / tall), 1)
        shade = np.interp(r, np.linspace(0, 1, len(self.plan["shade"])), self.plan["shade"]) * dark
        picture = np.zeros((*r.shape, 4), np.uint8)
        picture[..., :3] = COLOUR
        picture[..., 3] = np.round(shade * 255)
        return Image.fromarray(picture, "RGBA")
