"""The land out to the hills, and what the storm left: long banks of cloud
behind them, lit from the right (ring-south)."""
import trailkit  # noqa: F401
import fog_bank
import numpy as np
from coil_hours import DAWN
from fog_bank import Head

from . import land
from .views import PANEL

# How far, its foot's row, how high it swells there, how wide a heap shows, its seed.
BANKS = ((60.0, 476, 92, 330, 611), (54.0, 494, 66, 380, 733), (48.0, 512, 34, 340, 857))


def banks():
    """Heads shoulder to shoulder, swelling into towers and sinking again."""
    for i, (away, foot, tall, wide, seed) in enumerate(BANKS):
        r = np.random.default_rng(seed)
        swell = lambda unit: tall * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(unit / 330 + seed)) * (0.6 + 0.4 * np.sin(unit / 130 + 2 * seed)))
        heads, unit = [], -wide
        while unit < 3600 + wide:
            size = wide * float(r.uniform(0.7, 1.15))
            heads.append(Head(unit, size, float(swell(unit)), 14, seed + len(heads)))
            unit += size * float(r.uniform(0.34, 0.52))
        fog_bank.stand(f"bank{i}", PANEL, away, foot, heads)


def build(camera, look_only=False):
    land.lay()
    land.groves()
    banks()
    DAWN.light()
    return camera
