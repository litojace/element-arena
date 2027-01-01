"""The soft dark where a thing meets the boards: the sun's long shade is in
the light already, this is what lies under it. The crew's own is the page's
(themes/poster/welcome-deck.css), since not all of them are on every screen."""
import comickit  # noqa: F401
import numpy as np
from kinds import PAVING
from measure import UNIT
from panel_camera import TALL, WIDE

DARK = np.array((0.165, 0.063, 0.188), np.float32)  # the page's #2a1030
# In deck units: the middle of what it stands on, how far to each side and to
# us and away it reaches, how dark it is there.
FEET = {
    "wheel": [(-260, 154.6, 15, 4.0, 0.70)],
    "binnacle": [(-304.5, 18.6, 21, 6.6, 0.74)],
    "galley": [(-217, 14.0, 52, 8.0, 0.72)],
    "chart-table": [(-161, 79, 9, 4.0, 0.55), (-87, 79, 9, 4.0, 0.55)],
    "chest": [(215, 15.0, 60, 8.6, 0.74)],
    "bell": [(371, 17.4, 14, 6.4, 0.70), (407, 17.4, 14, 6.4, 0.70)],
}
LEAN = 0.10  # it reaches a little further to the left, away from the sun


def grounded(layer, picture):
    """The ship's picture with that shade on its boards, and on nothing else."""
    x0, _, r0, _ = layer.meta["window"]
    rows, cols = np.mgrid[0:layer.shape[0], 0:layer.shape[1]].astype(np.float32)
    x = (cols / layer.scale + x0 - WIDE / 2) / UNIT
    up = (TALL - rows / layer.scale - r0) / UNIT
    light = np.ones(layer.shape, np.float32)
    for at, foot, wide, deep, dark in (one for feet in FEET.values() for one in feet):
        off = np.hypot((x - at + LEAN * wide) / wide, (up - foot) / deep)
        light *= 1 - dark * np.clip(1.25 - off, 0, 1) ** 1.3 * np.where(off < 1.25, 1, 0)
    shade = np.where(layer.kind == PAVING, 1 - light, 0)[..., None]
    return np.dstack([picture[..., :3] * (1 - shade) + DARK * shade, picture[..., 3:]])
