"""Deep night, the moon high over the Nest's foot (heights-night)."""
import fog
from heights_hours import NIGHT

from .over_the_clouds import over

MOON = (2365, 226, 58)
SEA = dict(room=fog.Room(long=0.80, grow=0.35, tall=0.62), clear=75.0, much=0.95, vapor=fog.Vapor(fine=True))  # rounder, firmer puffs: the balcony shows them close


def build(camera, look_only=False):
    return over(camera, NIGHT, MOON, SEA)
