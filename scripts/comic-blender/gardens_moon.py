"""Inkwell Gardens' night (chapter 3): violet, under a crescent moon ahead of
us, everything's top in its light. The trail map's colors (gardens/air.py)."""
import trailkit  # noqa: F401
import bpy
import model
from paint import Air, Sky

_NIGHT = dict(lift="#0a0822", warm="#f0ecff", sun=(0.05, 0.05, 0.13), shade=(0.01, 0.01, 0.06), rich=0.88, ink=(0.040, 0.026, 0.075), bloom=0.8)
NEAR_AIR = Air(haze="#4d4590", near=16.0, far=70.0, least=0.0, most=0.45, pen=0.85, **_NIGHT)
# The far hills are built a tenth as large and as near as they lie.
FAR_AIR = Air(haze="#6d5cae", near=5.5, far=30.0, least=0.0, most=0.72, pen=0.35, **_NIGHT)


def sky(moon_at, bottom):
    """The night sky round a moon there, down to that row."""
    return Sky(colours=("#17143f", "#221d5a", "#352d7c", "#5a4aa0", "#8a70bc"), bottom=bottom, glow="#9a92e6", glow_at=(*moon_at, 300),
               cloud=("#3a3180", "#6256ac", "#a598dc"), veil="#8478c8", stars=190)


def moonlight(way=(0.30, -0.42, -0.86), strong=1.7, sky_strong=0.80):
    model.sun(way=way, energy=strong, colour="#ccd2ff", angle=0.03)
    bpy.data.objects["sun"].visible_glossy = False
    model.sky("#8580c4", sky_strong)
