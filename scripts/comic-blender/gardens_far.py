"""The hills beyond Inkwell Gardens for any place there: ridge behind wooded
ridge under a crescent moon. Built a tenth as large and as near as they lie
(`PanelCamera.small`)."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import numpy as np
from gardens.inkpurr import crescent
from kinds import THING
from kit import Shape, hue
from nature import leafy, leaves

import world_noise as wn

SMALL = 0.1
TONES = ("#454a86", "#544f94", "#655aa4", "#7a69b2")
WOODS = (("#2f5d5c", "#44786c", "#5f8f7c"), ("#4a4f8a", "#6266a4", "#7d80ba"), ("#8a5a9c", "#a878b8", "#c79ad4"))


@dataclass(frozen=True)
class Night:
    """The moon: across, its row, its radius (the picture's units). Ridges,
    the nearest first: how far, the row their crests stand about, how much
    they rise and fall. `tones`, `woods`: the ridges' colors, and the leaves
    of three kinds of crown; `many`: how many crowns stand on each of the two nearest."""
    moon: tuple
    ridges: tuple
    tones: tuple = TONES
    woods: tuple = WOODS
    many: int = 150


def crest(ridge, i, unit):
    _, row, swing = ridge
    return row - swing * 2.2 * (wn.at(unit / 520.0, np.full_like(unit, 7.0 * i), 1.0, 610 + i, 4) - 0.5)


def ridges(camera, night):
    units = np.linspace(-300, 3900, 260)
    for i, ridge in enumerate(night.ridges):
        away = ridge[0]
        high = camera.eye + (camera.horizon - crest(ridge, i, units)) * away / camera.focal
        rows = []
        for t in np.linspace(0, 1, 14):  # from the crest down toward us
            y = away - 1.6 * t
            z = high * (1 - t ** 1.6) - 0.05 * t
            rows.append([((u - 1800) / camera.focal * away, y, float(h)) for u, h in zip(units, z)])
        s = Shape(f"ridge-{i}", i).use(hue(night.tones[i % 4], second=night.tones[(i + 1) % 4], mottle=0.3, grain=6, worn=0, vary=0))
        s.sheet([row[::-1] for row in rows][::-1])
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    woods(camera, night)


def woods(camera, night):
    r = np.random.default_rng(611)
    crowns = []
    for i, tones in enumerate(night.woods):
        s = Shape("crown", i)
        leafy(s, (0, 0, 0.35), 0.42, leaves(tones), (1.0, 0.9, 0.85), 130, (0.06, 0.11))
        leafy(s, (0.28, 0, 0.22), 0.28, leaves(tones), (1.0, 0.9, 0.85), 60, (0.06, 0.11))
        crowns.append(s.mesh())
    for i, ridge in enumerate(night.ridges[:2]):
        away = ridge[0]
        for _ in range(night.many):
            u, t = float(r.uniform(-50, 3650)), float(r.uniform(0, 0.55))
            high = camera.eye + (camera.horizon - float(crest(ridge, i, np.array([u]))[0])) * away / camera.focal
            size = float(r.uniform(22, 46)) * away / camera.focal
            kit.stand(crowns[int(r.choice(3, p=(0.5, 0.35, 0.15)))], ((u - 1800) / camera.focal * away, away - 1.6 * t, high * (1 - t ** 1.6) - size * 0.15), size, float(r.uniform(0, 6)), THING)


def plain(camera):
    """Mist-coloured lawns down from the hills to our feet."""
    s = Shape("far-plain").use(hue("#4b4a86", second="#5a5698", mottle=0.3, worn=0, vary=0))
    s.box((0, 20.0, -0.06), (60, 39.0, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def moon(camera, night, away=4.0):
    u, row, r = night.moon
    k = away / camera.focal
    s = Shape("moon").use(hue("#fff3cf", second="#f3dca6", glow=1.0, mottle=0.06, worn=0, vary=0))
    crescent(s, (0, 0, 0), r * k, 0.004, math.radians(28), 0.70)
    o = kit.stand(s.mesh(), ((u - 1800) * k, away, camera.eye + (camera.horizon - row) * k), index=THING)
    o.visible_shadow = False


def build_far(camera, night):
    small = camera.small(SMALL)
    ridges(small, night)
    plain(small)
    moon(small, night)
    return small
