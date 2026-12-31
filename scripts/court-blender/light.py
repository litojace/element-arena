"""The light a court lies in: how strong the sun, the sky and the painter's
own light from our side are, and their colors."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Light:
    sun: float = 2.15
    sun_colour: str = "#ffe9c4"
    soft: float = 0.06     # how wide it looks (radians): how soft a shade grows away from its foot
    sky: float = 0.64
    sky_colour: str = "#a9c3f6"
    front: float = 0.95
    front_colour: str = "#ffd9b0"
