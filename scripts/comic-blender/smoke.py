"""Chimney smoke, brushed over a painted layer. A place's air.py says where:
SMOKE = {layer: (Smoke(across, row, how high, how wide), …)}."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

F = np.float32
WIND = 0.42  # how far it leans for each unit it climbs, high up


@dataclass(frozen=True)
class Smoke:
    unit: float
    row: float
    tall: float = 150
    wide: float = 13
    colour: str = "#a99db8"
    warm: str = "#e0a878"   # where the fire below still lights it
    strong: float = 0.62


def puffs(layer, plumes):
    """Their colour and how much of what is behind they hide."""
    left, _, up, _ = layer.meta["window"]
    rows = (np.arange(layer.shape[0], dtype=F) / layer.scale + up)[:, None]
    cols = (np.arange(layer.shape[1], dtype=F) / layer.scale + left)[None]
    billow, curl = layer.cloudy(26, 61, 4), layer.cloudy(70, 62, 3)
    hides, colour = np.zeros(layer.shape, F), np.zeros((*layer.shape, 3), F)
    for p in plumes:
        up_ = (p.row - rows) / p.tall
        t = np.clip(up_, 0, 1)
        middle = p.unit + p.tall * WIND * t ** 1.7 + (curl - 0.5) * 60 * t
        wide = p.wide * (0.75 + 2.4 * t)
        off = np.abs(cols - middle) / wide
        body = smooth(1.0, 0.25, off + (billow - 0.5) * 1.5 * (0.35 + t)) * smooth(0.0, 0.04, up_) * smooth(1.0, 0.30, up_)
        a = (p.strong * body).astype(F)
        tint = mix(rgb(p.warm), rgb(p.colour), smooth(0.0, 0.35, t) * np.ones_like(cols))
        colour, hides = mix(colour, tint, (a / np.maximum(a + hides * (1 - a), 1e-4))), a + hides * (1 - a)
    return colour, hides
