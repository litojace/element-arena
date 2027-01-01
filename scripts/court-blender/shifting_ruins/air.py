"""How the playroom is painted over: warm morning light, and two soft panes
of it from the windows lying across the floor."""
import courtkit  # noqa: F401
import numpy as np
from noise import smooth
from paint import Air

AIR = Air(haze="#f6e6d0", near=0, far=1, least=0, most=0, lift="#050200", warm="#fffaf0",
          pen=0.95, sun=(0.04, 0.035, 0.01), shade=(0.02, 0.01, 0.03), rich=1.04, under=0.28)
GRAIN = 0.022
# Blocks, rails, boards and the rug's edges are built straight.
WANDER = 0
# Each window on the back wall (px across: from, to), and how far its light
# has slid to the right when it reaches the near edge.
WINDOWS = (250, 550), (1050, 1350)
SLID, LIT = 230.0, 0.11


def panes(layer):
    """Where the windows' light lies on the floor: each pane's edges soft, a
    bar's shade down its middle and across, fading toward us. 0 to 1."""
    x, y = layer.cols(), layer.rows()
    down = np.clip(y / 900, 0, 1)
    across, out = x - SLID * down, 0.0
    bar = lambda d, half: smooth(half + 20, half - 8, np.abs(d))
    for a, b in WINDOWS:
        edge = 20 + 24 * down
        pane = smooth(a - edge, a + edge, across) * smooth(b + edge, b - edge, across)
        out = np.maximum(out, pane * (1 - 0.35 * bar(across - (a + b) / 2, 5)) * (1 - 0.35 * bar(y - 390, 6)))
    return out * smooth(0, 60, y) * smooth(1100, 500, y)


def dusk(layer):
    """How far into the room's dim ends a spot lies, past all a fight shows of
    it: 0 round the rug, 1 at the picture's own edge."""
    x, y = layer.cols(), layer.rows()
    return np.maximum(smooth(380, 800, np.maximum(-x, x - 1600)), smooth(1130, 1600, y))


def air(layer, img):
    if layer.meta["part"] in ("court", "dress", "around"):
        on_floor = (layer.normal[..., 2] > 0.6) * 1.0
        img = img * (1 + LIT * (panes(layer) * on_floor)[..., None] * (1.15, 1.0, 0.72))
    if layer.meta["part"] == "around":
        img = img * (1 - dusk(layer)[..., None] * (0.42, 0.50, 0.50))
    return img, np.zeros(layer.shape, np.float32)
