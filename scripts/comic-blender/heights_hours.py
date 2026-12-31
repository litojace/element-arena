"""Dozy Heights' hours (chapter 4): its evening, its night, the night's end
and the sunrise. Every place there takes its light, air and sky from here; the
evening's colors are the trail map's (trail-blender/heights/air.py)."""
from dataclasses import dataclass, replace

import trailkit  # noqa: F401
import bpy
import model
from halos import Halo
from paint import Air, Sky

HORIZON = 504
AFTER_DARK = Halo("#ffd79a", 2.6, 0.62)   # round each lamp, and the moon
AT_DUSK = Halo("#ffe0a8", 2.2, 0.45, moon="#ffe6d0")


@dataclass(frozen=True)
class Hour:
    """`near` is the air among things at their own size; `far` the air over the
    sea of cloud. `sun`: which way it shines, how strong, its color, how soft;
    `fill`: what the sky gives."""
    sky: Sky
    near: Air
    far: Air
    sun: tuple
    fill: tuple
    over_clouds: float = 1.0  # the light there, whose three colors are the painter's

    def light(self, brighter=1.0):
        way, strong, colour, soft = self.sun
        model.sun(way=way, energy=strong * brighter, colour=colour, angle=soft)
        bpy.data.objects["sun"].visible_glossy = False
        model.sky(self.fill[0], self.fill[1] * brighter)

    def with_glow(self, at):
        return replace(self, sky=replace(self.sky, glow_at=at))


def _airs(haze, most, **tint):
    """The two airs of an hour. The sea of cloud keeps its own three colors."""
    return Air(haze=haze, near=13.0, far=70.0, least=0.0, most=0.42, pen=0.85, **tint), \
        Air(haze=haze, near=60.0, far=420.0, least=0.0, most=most, pen=0.5, **tint)


_NEAR, _FAR = _airs("#e8aeb4", 0.80, lift="#0c0512", warm="#fff3e8", sun=(0.24, 0.13, 0.02), shade=(0.02, 0.01, 0.07), rich=1.08, ink=(0.115, 0.060, 0.120),
                    sea=("#9074bf", "#e3adbd", "#ffe2b8"), bloom=0.55)
EVENING = Hour(
    sky=Sky(colours=("#342e72", "#55478f", "#85609f", "#c0809f", "#ef9f92", "#ffc98c"), bottom=HORIZON, glow="#ffd79c", glow_at=(60, 500, 620),
            cloud=("#a47cbc", "#eeb0bc", "#ffe4c0"), veil="#f2a9b4", stars=170),
    near=_NEAR, far=_FAR, sun=((0.80, -0.04, -0.52), 3.0, "#ffd0a0", 0.09), fill=("#a294f0", 0.55))

_NIGHT = dict(lift="#0a0822", warm="#f0ecff", sun=(0.05, 0.05, 0.11), shade=(0.01, 0.01, 0.05), rich=0.92, ink=(0.040, 0.026, 0.080), bloom=0.8)
_NEAR, _FAR = _airs("#7468b2", 0.70, sea=("#625aa6", "#a19adb", "#e6e2fd"), **_NIGHT)
NIGHT = Hour(
    sky=Sky(colours=("#15163f", "#201f56", "#2f2c6c", "#49438a", "#6a5da6", "#8a78bc"), bottom=HORIZON, glow="#8f8ade", glow_at=(2365, 226, 420),
            cloud=("#3a3180", "#6256ac", "#a598dc"), veil="#7a72bc", stars=620),
    near=_NEAR, far=_FAR, sun=((-0.62, -0.10, -0.70), 1.9, "#d0d0ff", 0.04), fill=("#857cd0", 0.72), over_clouds=1.5)

_NEAR, _FAR = _airs("#c793b4", 0.72, sea=("#6658a2", "#a68dc6", "#efcbdd"), **_NIGHT)
FIRST_LIGHT = Hour(
    sky=Sky(colours=("#191a49", "#28276a", "#474181", "#7a659f", "#ba86aa", "#f2b9a4"), bottom=HORIZON, glow="#ffc2a2", glow_at=(2880, 520, 420),
            cloud=("#5a4b94", "#a07eb4", "#f0b8b8"), veil="#8f7cbc", stars=110),
    near=_NEAR, far=_FAR, sun=NIGHT.sun, fill=("#9a86cc", 0.78), over_clouds=1.45)

_NEAR, _FAR = _airs("#ffe0c8", 0.72, lift="#0c0814", warm="#fff8ea", sun=(0.05, 0.05, 0.04), shade=(0.02, 0.01, 0.05), rich=1.04, ink=(0.115, 0.075, 0.120),
                    sea=("#b6a2d6", "#efd2dc", "#fff6ea"), bloom=0.0)
SUNRISE = Hour(
    sky=Sky(colours=("#7fa6d8", "#a4b9e4", "#cfc6e2", "#f3cfd0", "#ffdcae", "#ffeec4"), bottom=HORIZON, glow="#fff2c0", glow_at=(2358, 462, 420),
            cloud=("#b09ad0", "#f0ccd4", "#fff0dc"), veil="#ffe2d4"),
    near=_NEAR, far=_FAR, sun=((-0.74, -0.10, -0.52), 3.2, "#fff0cc", 0.08), fill=("#b4b0ee", 0.80), over_clouds=0.68)
