"""The land out to the hills, and what the storm left: long banks of cloud
behind them, lit from the right (ring-south)."""
import trailkit  # noqa: F401
import cloud_floor
import kit
import numpy as np
from coil_hours import DAWN
from kinds import CLOUDSEA

from . import land
from .views import PANEL

# How far, its foot's row, how high it swells there, how wide a heap shows, its seed.
BANKS = ((60.0, 476, 92, 190, 611), (54.0, 494, 66, 230, 733), (48.0, 512, 34, 200, 857))


def banks():
    """Heaps shoulder to shoulder, swelling into towers and sinking again."""
    up = lambda row, away: PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal
    for away, foot, tall, wide, seed in BANKS:
        r = np.random.default_rng(seed)
        heaps = [cloud_floor.heap(seed + i, 0.30 + 0.14 * i) for i in range(5)]
        k = wide / 2 * away / PANEL.focal
        swell = lambda unit: tall * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(unit / 330 + seed)) * (0.6 + 0.4 * np.sin(unit / 130 + 2 * seed)))
        unit = -wide
        while unit < 3600 + wide:
            high = swell(unit)
            for level in np.arange(0, high, wide * 0.14):
                size = k * float(r.uniform(0.55, 0.95)) * (1 - 0.35 * level / tall)
                x, y = PANEL.spot(unit + float(r.normal(0, wide * 0.12)), away + float(r.uniform(-1.5, 1.5)) + level * 0.02)
                kit.stand(heaps[int(r.integers(5))], (x, y, up(foot - level, away) - 0.5 * size), size, float(r.uniform(-0.6, 0.6)), CLOUDSEA, bool(r.integers(2)))
            unit += wide * float(r.uniform(0.18, 0.30))


def build(camera, look_only=False):
    land.lay()
    land.groves()
    banks()
    DAWN.light()
    return camera
