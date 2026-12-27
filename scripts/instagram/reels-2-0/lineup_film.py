"""One champion's film for the line-up (lineup.ts), measured: how high its feet
are, how much of it shows, and how far it reaches to each side, for its shadow
(lineup_shadow.py) and its place (lineup-picture.py).
"""
import numpy as np
from PIL import Image

# A row or column of a champion's own body, not a snowflake or a puff of dust.
# (its share of full strength; the row's width and the column's height, in the
# fighter's own units).
SOLID, ACROSS, TALL = 0.6, 5.4, 1.8


# A champion shown less than this is see-through.
WHOLE = 0.9


class Film:
    def __init__(self, out, plan, champion):
        self.files = [f"{out}/lineup/{champion['id']}-{t:04d}.png" for t in range(champion["filmed"])]
        self.scale = plan["scale"]
        self.ground = plan["cell"]["feet"] + champion["drop"]
        self.half = champion["shadow"]
        lifts, self.shown, self.reach = [], [], []
        for t in range(len(self.files)):
            alpha = np.asarray(self.frame(t))[:, :, 3] / 255
            lift, shown = self.standing(alpha)
            lifts.append(lifts[-1] if lift is None and lifts else lift or 0)
            self.shown.append(shown)
            self.reach.append(self.sides(alpha))
        # Smoothed: feet are measured to the pixel, a shadow glides.
        self.lifts = np.convolve(np.pad(lifts, 1, mode="edge"), [0.25, 0.5, 0.25], "valid")

    def frame(self, t):
        with Image.open(self.files[t]) as im:
            return im.convert("RGBA")

    def whole(self, t):
        return self.shown[t] >= WHOLE

    def standing(self, alpha):
        """How high its feet are (None when it can't be seen), and how much of
        it shows (0 to 1)."""
        middle = alpha.shape[1] // 2
        body = alpha[:, round(middle - self.half) : round(middle + self.half)]
        seen = body[body > 0.02]
        shown = np.percentile(seen, 90) if seen.size else 0
        if shown <= 0.05:
            return None, 0
        rows = np.flatnonzero((body > SOLID * shown).sum(axis=1) >= ACROSS * self.scale)
        return (max(0, self.ground - rows[-1]) if len(rows) else None), shown

    def sides(self, alpha):
        """How far it reaches left and right of where it stands."""
        columns = np.flatnonzero((alpha > 0.4).sum(axis=0) >= TALL * self.scale)
        middle = alpha.shape[1] // 2
        return (middle - columns[0], columns[-1] - middle) if len(columns) else (0, 0)
