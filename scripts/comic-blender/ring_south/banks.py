"""What the storm left: long banks of cloud behind the hills, lit from the
right. The far picture lays them behind its land (air.py, BACKED)."""
import fog_bank
import numpy as np
from coil_hours import DAWN
from fog_bank import Head

# How far, its foot's row, how high it swells there, how wide a heap shows, its seed.
BANKS = ((60.0, 476, 70, 330, 611), (54.0, 494, 52, 380, 733), (48.0, 512, 30, 340, 857))


def swell(unit, tall, seed):
    """How high a bank stands there: it swells into towers and sinks again."""
    return tall * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(unit / 330 + seed)) * (0.6 + 0.4 * np.sin(unit / 130 + 2 * seed)))


def build(camera, look_only=False):
    for i, (away, foot, tall, wide, seed) in enumerate(BANKS):
        r = np.random.default_rng(seed)
        heads, unit = [], -wide
        while unit < 3600 + wide:                            # shoulder to shoulder
            size = wide * float(r.uniform(0.7, 1.15))
            heads.append(Head(unit, size, float(swell(unit, tall, seed)), 24, seed + len(heads)))
            unit += size * float(r.uniform(0.34, 0.52))
        fog_bank.stand(f"bank{i}", camera, away, foot, heads, billow=0.15, soft=0.5, much=0.6, great=1.1)
    DAWN.light()
    return camera
