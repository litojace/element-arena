"""The light a court lies in: how strong the sun, the sky and the painter's
own light from our side are, and their colors."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Light:
    sun: float = 2.15
    sun_colour: str = "#ffe9c4"
    sky: float = 0.62
    sky_colour: str = "#b9cdf2"
    front: float = 0.95
    front_colour: str = "#ffd9b0"
