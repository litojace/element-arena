"""How the fishing close-up is painted over: a warm sun from the upper right,
haze that pales the hills, a thin pen."""
from dataclasses import replace

import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb
from paint import Air, Sky

from .view import BANK

AIR = Air(haze="#b7d3e2", near=14, far=60, least=0, most=0.78, lift="#050403", warm="#fff6e6",
          pen=0.75, sun=(0.08, 0.06, 0.01), shade=(0.01, 0.01, 0.04), rich=1.06, under=0.28, wander=0)
SKY = Sky(colours=("#4f9fe0", "#76b7ea", "#a5d2ef", "#d6ebee"), bottom=300, glow="#fff3cf", glow_at=(1690, 62, 300),
          cloud=("#b9bfd8", "#e3e6ef", "#fffdf6"))

# The fog clouds' shade, body and light: by day the story's own.
CLOUDS = {"day": replace(AIR, sea=("#b7b7d4", "#f0e8e8", "#fffbf2")), "night": replace(AIR, sea=("#3a4478", "#7683ba", "#c3cdf0"))}

# The far bank's darkest shade.
DEEPEST = rgb("#2f4038")

# How much of the haze lies before a thing that far away: none on the bank and
# its first trees, some on those behind them, more on the last, most on the hills.
DEPTHS = ((15.6, 0.0), (16.2, 0.03), (16.9, 0.13), (17.7, 0.17), (18.4, 0.33), (19.3, 0.42), (30, 0.60), (52, 0.76))


def hazed(img, away):
    k = np.interp(away, *zip(*DEPTHS)).astype(np.float32)[..., None]
    return mix(img, rgb(AIR.haze), k), np.squeeze(k)


def lifted(img, depth):
    """The far bank's deepest shade is a dim, cool green, never black: that
    much air lies before it. What is near keeps its own dark."""
    dark = np.clip(1 - img.max(-1) / 0.34, 0, 1) * (depth > BANK * 0.8)
    return mix(img, np.float32(DEEPEST), dark * 0.95)
