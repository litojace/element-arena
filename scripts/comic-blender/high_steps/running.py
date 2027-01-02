"""The same wax as it lets go (climb-wax-running): open over the steps in
ragged patches, thick still by their sides and their head, bright streams
between."""
import numpy as np
from hearth_town.drape import Skin, pool
from kit import hue
from peaks import palette as P
from peaks_hours import DUSK

from .climb import FLIGHT

# Across the stair, where it starts and ends down the flight (0 to 1), half how wide.
STREAMS = ((-0.72, 0.10, 1.0, 0.048), (-0.50, 0.0, 1.0, 0.034), (-0.29, 0.0, 0.45, 0.024), (0.07, 0.0, 0.74, 0.030), (0.24, 0.0, 1.0, 0.027), (0.46, 0.0, 0.52, 0.027), (0.63, 0.05, 1.0, 0.045), (0.82, 0.20, 1.0, 0.052))


def build(camera, look_only=False):
    wet = hue(P.WAX, second=P.WAX_LIT, rough=0.16, mottle=0.06, worn=0.0, vary=0)
    skin = Skin(FLIGHT, 75, fill=0.26, lift=0.012)
    ragged = skin.noise(0.46, 0.55, 5, 2) - 0.5
    skin.keep((np.abs(skin.u) - 0.44) * 4.0 + ragged * 4.2 - 0.28 - skin.down * 0.15 + (skin.down < 0.06) * 0.6).sheet(0.034)
    top, foot = skin.edges[-1] + 0.2, 0.04
    for i, (u, a, b, half) in enumerate(STREAMS):
        skin.run(u, top - a * (top - foot), top - b * (top - foot), half, 0.030 + half * 0.7, 0 if b == 1 else 0.4, 90 + i)
    skin.fringe(16, 0.030, (0.9, 2.2)).stand("running-wax", wet)
    pool(FLIGHT, wet, 1.60, 1.02, 0.11, 76)
    DUSK.light()
    return camera
