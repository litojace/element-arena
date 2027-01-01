"""How the glasshouse is painted over: clear noon light, a thin warm pen."""
import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND, THING
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#e4ecdc", near=0, far=1, least=0, most=0, lift="#0a0602", warm="#fff8e6",
          pen=0.80, sun=(0.04, 0.045, 0.02), shade=(0.02, 0.02, 0.045), rich=0.98, under=0.28)
# The rows over which the garden behind the house fades into the sky.
PLAIN = (-90.0, -250.0)
SKY_LOW, SKY_HIGH = "#e6eee0", "#a9d0dc"
GRAIN = 0.018
# A house of iron, panes and slabs: the brush draws them straight.
WANDER = 0
BAY = 200
# Where the back windows' colored light lies on the plinth (rows of the picture).
LIT_ROWS = -56.0, -30.0


def cast(layer, img):
    """Pale gold, aqua and green on the plinth's top, from the glass over it."""
    rows, cols = layer.rows(), layer.cols()
    bay = np.floor((cols - 100) / BAY)
    off = np.abs(cols - (bay + 1) * BAY - 14 - 0.4 * (rows - LIT_ROWS[0]))
    much = smooth(52, 26, off) * smooth(LIT_ROWS[0], LIT_ROWS[0] + 7, rows) * smooth(LIT_ROWS[1], LIT_ROWS[1] - 7, rows) * (layer.kind == THING)
    tone = np.stack([rgb(c) for c in P.CAST])[np.mod(bay, 3).astype(int)]
    return img * (1 + (tone * 1.06 - 1) * 0.55 * much[..., None])


def air(layer, img):
    rows = np.broadcast_to(layer.rows(), layer.shape)
    sky = mix(rgb(SKY_LOW), rgb(SKY_HIGH), smooth(-230, -440, rows))
    veil = np.where(layer.kind == GROUND, smooth(*PLAIN, rows), 0).astype(np.float32)
    img = cast(layer, img)
    return mix(img, sky.astype(np.float32), veil), veil
