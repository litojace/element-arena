"""One hour of a place's day: its sky, the air near and far, its lamps and its
sun. A chapter's own hours are lists of these (promenade_hours.py,
peaks_hours.py)."""
from dataclasses import dataclass, replace

import trailkit  # noqa: F401
import bpy
import model
from paint import Air, Sky

HORIZON = 504


@dataclass(frozen=True)
class Hour:
    sky: Sky
    near: Air
    far: Air
    fill: tuple                 # the sky's own light: its color, how strong
    sun: tuple = ()             # which way it shines, how strong, its color, how soft
    lit: bool = False           # are its lamps and houses

    def light(self, brighter=1.0):
        model.sky(self.fill[0], self.fill[1] * brighter)
        if self.sun:
            way, strong, colour, soft = self.sun
            model.sun(way=way, energy=strong * brighter, colour=colour, angle=soft)
            bpy.data.objects["sun"].visible_glossy = False


def airs(haze, most, **tint):
    """The air among things at their own size, and over far land."""
    near = Air(haze=haze, near=12.0, far=95.0, least=0.0, most=most, pen=0.85, **tint)
    return near, replace(near, near=40.0, far=260.0, least=0.08, most=0.85, pen=0.6)
