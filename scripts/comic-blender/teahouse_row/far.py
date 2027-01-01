"""The sky over the row, the moon behind its roofs (gardens-row-far)."""
from gardens_far import Night, build_far
from gardens_moon import moonlight

from .street import MOON_AT
from .views import PANEL

NIGHT = Night(moon=(*MOON_AT, 46), ridges=((9.0, 440, 24), (15.0, 420, 24), (24.0, 402, 18)))


def build(camera, look_only=False):
    small = build_far(PANEL, NIGHT)
    moonlight()
    return small
