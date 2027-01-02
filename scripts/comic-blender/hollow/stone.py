"""What the cave is made of: the Crystal Hollow court's own stone, crystals and
light, read from the court (scripts/court-blender/crystal_hollow), so that who
reads about the place and then fights there knows it at once."""
import os
import sys

import trailkit  # noqa: F401  (first: it opens the trail kit)
import numpy as np
from kit import painted, raw_mesh, stand
from kinds import THING
from noise import rgb, to_linear

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "court-blender"))  # last: names here win
from crystal_hollow.crystals import Cluster, material  # noqa: E402
from crystal_hollow.palette import AMBER, DEEP, FLOOR, FLOOR_WORN, FOOT, SLATE, STAIN, TEAL, VEIN, VIOLET  # noqa: E402

# From its joints to its worn edges.
DARK, DIM, LIT = rgb(FOOT), rgb(SLATE.tones[1]), rgb(FLOOR_WORN)
GROUND_DIM, HEALED, COPPER = rgb(FLOOR[0]), rgb(VEIN), rgb(STAIN)
DRIP, DRIP_DARK = SLATE.tones[5], DEEP.tones[1]
# The light each kind throws on the stone round it.
LIGHT_OF = {AMBER: "#ffb050", TEAL: "#58dcd6", VIOLET: "#9a7cff"}
PALE = "#3fdcc4"   # teal, spread over a whole wall
GLOW = 0.62   # a little less of their own light than from above: the cave is dim


def slate():
    """Loose rock and the knuckles crystals grow from."""
    return painted("hollow-slate", SLATE.tones[1], second=SLATE.tones[2], strata=(SLATE.tones[3], 9), mottle=0.18, grain=16, bump=0.6, worn=0.25)


class Crystals(Cluster):
    """The court's crystals, in this cave's own units."""

    def tuft(self, size, hue, many, second=None):
        """One great crystal, `size` high, others leaning away to both sides,
        lesser toward the ends; `second`: a few of another kind among them."""
        r = self.rnd
        self.grow(np.array([0.0, 0.0, -0.03]), np.array([0.03, -0.04, 1.0]), 0.125 * size, size, hue, 1.7)
        for k in range(many):
            side, share = -1 if k % 2 else 1, (k // 2 + 1) / (many // 2 + 1)
            deep = float(r.uniform(-1, 1))
            root = np.array([side * (0.05 + 0.24 * share) * size, -deep * 0.10 * size, -0.03])
            way = np.array([side * (0.12 + 0.62 * share) * float(r.uniform(0.75, 1.2)), deep * 0.10 - 0.05, 1.0])
            self.grow(root, way, 0.088 * size * (1.1 - 0.45 * share) * float(r.uniform(0.8, 1.1)), size * float(r.uniform(0.72, 0.95)) * (1 - 0.60 * share),
                      second if second and k % 4 == 3 else hue, 1.8, shade=0.30 if deep < -0.3 else 0.0)
        return self

    def chips(self, size, hue, many=10):
        for _ in range(many):
            a, d = self.rnd.uniform(np.pi, 2 * np.pi), size * self.rnd.uniform(0.40, 0.75)
            way = np.array([self.rnd.uniform(-1, 1), self.rnd.uniform(-0.6, 0.3), 0.7])
            self.grow(np.array([d * np.cos(a), 0.6 * d * np.sin(a), 0.0]), way, 0.022 * size, 0.11 * size * self.rnd.uniform(0.6, 1.2), hue, 1.5)
        return self

    def stand_at(self, at):
        tint = to_linear(np.clip(np.concatenate(self.tint), 0, 1))
        return stand(raw_mesh(self.name, np.concatenate(self.co), np.concatenate(self.quads), material(GLOW), tint, smooth=False), at, index=THING)
