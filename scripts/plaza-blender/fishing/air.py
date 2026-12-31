"""How the fishing close-up is painted over: a warm sun from the upper right,
haze that pales the hills, a thin pen."""
import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb
from paint import Air, Sky

AIR = Air(haze="#b7d3e2", near=14, far=60, least=0, most=0.78, lift="#050403", warm="#fff6e6",
          pen=0.75, sun=(0.08, 0.06, 0.01), shade=(0.01, 0.01, 0.04), rich=1.06, under=0.28, wander=1.2)
SKY = Sky(colours=("#4f9fe0", "#76b7ea", "#a5d2ef", "#d6ebee"), bottom=300, glow="#fff3cf", glow_at=(1690, 62, 300),
          cloud=("#b9bfd8", "#e3e6ef", "#fffdf6"))


# How much of the haze lies before a thing that far away: next to none on the
# bank, some on its first trees, more on those behind them, most on the hills.
DEPTHS = ((13, 0.0), (14, 0.03), (17.1, 0.09), (17.9, 0.14), (18.7, 0.34), (19.3, 0.42), (30, 0.60), (52, 0.76))


def hazed(img, away):
    k = np.interp(away, *zip(*DEPTHS)).astype(np.float32)[..., None]
    return mix(img, rgb(AIR.haze), k), np.squeeze(k)
