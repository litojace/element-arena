"""How the coliseum is painted over: warm light, a thin pen, and evening haze
that takes the plain and each range of mountains a little more than the last."""
import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND, SOFT
from noise import fbm, mix, rgb, smooth
from paint import Air

AIR = Air(haze="#f3d9bb", near=0, far=1, least=0, most=0, lift="#0a0400", warm="#fff3df",
          pen=0.95, sun=(0.05, 0.05, 0.02), shade=(0.03, 0.01, 0.05), rich=0.96, under=0.30)
# The rows over which the plain fades into the sky, whole at the last.
PLAIN = (-60.0, -262.0)
# How much of the first range the haze takes, and of the last.
RANGES = 0.26, 0.74
SKY_LOW, SKY_HIGH = "#f8e4c6", "#bcd3dc"
GRAIN = 0.035


def air(layer, img):
    rows = np.broadcast_to(layer.rows(), layer.shape)
    sky = mix(rgb(SKY_LOW), rgb(SKY_HIGH), smooth(-235, -430, rows + (layer.cloudy(170, 7, 4) - 0.5) * 110))
    # Long low banks, four times as wide as they are high.
    high, wide = (n / layer.scale for n in layer.shape)
    cloud = smooth(0.50, 0.66, fbm(layer.shape, (high / 45, wide / 180), 9, 4)) * smooth(-262, -310, rows)
    sky = mix(sky, rgb("#fff4e2"), 0.7 * cloud)
    veil = np.where(layer.kind == GROUND, smooth(*PLAIN, rows), 0).astype(np.float32)
    hills = layer.kind == SOFT
    if hills.any():
        first, last = np.percentile(layer.depth[hills], (2, 98))
        far = np.clip((layer.depth - first) / max(last - first, 1e-3), 0, 1)
        # Mist lies in the valleys at their feet.
        veil = np.where(hills, np.maximum(RANGES[0] + (RANGES[1] - RANGES[0]) * far, 0.75 * smooth(-262, -205, rows)), veil)
    behind = np.where(layer.kind == GROUND, 1, 0)[..., None] * sky + np.where(layer.kind == GROUND, 0, 1)[..., None] * rgb(SKY_LOW)
    return mix(img, behind.astype(np.float32), veil), veil
