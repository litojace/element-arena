"""How well the Lobby's names read against what touches them.

python3 scripts/achievement-drafts/edge.py <folder of shots>

The spec "lobby edge" shoots the names as they are and in flat magenta, at 3x.
The letters are the magenta; what touches them is the ring of 1 css px round
them. Prints the contrast of the cream with that ring: its middle, and the
lightest tenth of it (WCAG AA: 4.5).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

SHOTS, RING = Path(sys.argv[1]), 3
CREAM = (246, 236, 217)


def light(rgb):
    c = np.asarray(rgb, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return c @ np.array([0.2126, 0.7152, 0.0722])


def grow(mask, by):
    out = mask.copy()
    for _ in range(by):
        wide = out.copy()
        wide[1:] |= out[:-1]
        wide[:-1] |= out[1:]
        wide[:, 1:] |= out[:, :-1]
        wide[:, :-1] |= out[:, 1:]
        out = wide
    return out


for edge, name in (("0", "today"), ("1", "1 px"), ("1.4", "1.4 px")):
    flat = np.asarray(Image.open(SHOTS / f"edge-{edge}-flat.png").convert("RGB")).astype(int)
    shot = np.asarray(Image.open(SHOTS / f"edge-{edge}.png").convert("RGB"))
    letters = (flat[..., 0] > 120) & (flat[..., 2] > 120) & (flat[..., 1] < 60) & (shot[..., 1] > 110)
    solid = grow(letters, 1)  # the letters' own soft rim
    ring = light(shot[grow(solid, RING) & ~solid])
    cream = light(CREAM)
    middle, worst = np.median(ring), np.quantile(ring, 0.9)
    print(f"{name}: {letters.sum()} px of letters, middle {(cream + .05) / (middle + .05):.1f}, lightest tenth {(cream + .05) / (worst + .05):.1f}")
