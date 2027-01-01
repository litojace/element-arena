"""What the open door and the windows show: the street, a neighbor's house,
the far cones against the sunset."""
import numpy as np

import land_sheet
import snow_peaks
from hearth_town import houses
from hearth_town.houses import House
from noise import mix, rgb, smooth

import world_noise as wn

from .views import AWAY, PANEL


def stand():
    snow_peaks.stand(PANEL, ((700, 62, 700), (1500, 40, 700), (2060, 70, 620), (2900, 60, 800)), 506, 90.0, 141, "#6a4a6c", "#8d5f78", line=3.0)
    away = np.geomspace(AWAY + 0.15, 90, 160)[:, None]
    unit = np.linspace(200, 3300, 500)[None]
    x, y = (np.broadcast_to(q, (160, 500)) for q in PANEL.spot(unit, away))
    col = mix(rgb("#9c8088"), rgb("#c09a90"), smooth(0.35, 0.65, wn.at(x, y, 0.8, 641, 4)))
    land_sheet.stand("street", x, y, np.full(x.shape, -0.015), col)
    houses.stand(House(2520, 552, 150, "slate", "#8a5a3c", True, 12), PANEL)
