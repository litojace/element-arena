"""How the fishing close-up is painted over: a warm sun from the upper right,
haze that pales the hills, a thin pen."""
import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air, Sky

AIR = Air(haze="#c3dbe0", near=20, far=60, least=0, most=0.62, lift="#050403", warm="#fff6e6",
          pen=0.75, sun=(0.08, 0.06, 0.01), shade=(0.01, 0.01, 0.04), rich=1.06, under=0.28, wander=1.2)
SKY = Sky(colours=("#4f9fe0", "#76b7ea", "#a5d2ef", "#d6ebee"), bottom=300, glow="#fff3cf", glow_at=(1690, 62, 300),
          cloud=("#b9bfd8", "#e3e6ef", "#fffdf6"))


def hazed(img, away):
    k = AIR.least + (AIR.most - AIR.least) * smooth(AIR.near, AIR.far, away)
    return mix(img, rgb(AIR.haze), k), np.squeeze(k)
