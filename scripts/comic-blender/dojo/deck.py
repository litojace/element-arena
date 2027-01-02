"""The Dojo from its near edge (dojo): the deck, the mats and the paper screen,
the garden and the fence behind, bamboo over it and out of the picture."""
import numpy as np

import trailkit  # noqa: F401
import kit
from kinds import LITTLE
from kit import Shape, hue

from promenade_hours import DOJO

from . import bamboo, floor, planting, screen
from .views import FENCE, PANEL

CLUMPS = ((250, 420, 6, 70), (850, 300, 4, 80), (3330, 420, 6, 90))
ALONE = ((2950, 33, 46, 101), (3024, 26, 96, 104))


def grove():
    """Stems in clumps behind the fence, each with a lean of its own."""
    for middle, wide, many, seed in CLUMPS:
        r = np.random.default_rng(seed)
        for i in range(many):
            k, own = i / (many - 1) - 0.5, float(r.random())
            bamboo.culm(middle + k * wide + (own - 0.5) * 30, FENCE["foot"] - 4 - 8 * (i % 2), -40, 24 + 20 * own, k * 90 + (own - 0.5) * 60, seed + i)
    for unit, thick, lean, seed in ALONE:
        bamboo.culm(unit, FENCE["foot"] - 6, -40, thick, lean, seed)


def petals(many=46):
    """Blown in from the garden."""
    r, s = np.random.default_rng(131), Shape("fallen")
    for i in range(many):
        row = float(r.uniform(700, 880))
        x, y = PANEL.spot(float(r.uniform(650, 3050)), PANEL.away_at(row))
        q, a = float(r.uniform(0.016, 0.026)), float(r.uniform(0, 6.3))
        c, d = np.cos(a), np.sin(a)
        s.use(hue(("#f7b6c6", "#f08fa8", "#fff1ea")[i % 3], worn=0, vary=0))
        s.add([(x + q * (u * c - 0.62 * v * d), y + q * 2.2 * (u * d + 0.62 * v * c), 0.052 + 0.008 * u * u) for u, v in ((-1, 0), (-0.3, 0.9), (0.6, 0.7), (1, 0), (0.6, -0.7), (-0.3, -0.9))], [tuple(range(6))])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build(camera, look_only=False):
    floor.boards()
    floor.mats()
    planting.plant()
    bamboo.fence()
    grove()
    screen.stand()
    petals()
    DOJO.light()
    return camera
