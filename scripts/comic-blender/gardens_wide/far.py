"""The sky over the gardens: the moon, the hills beyond the Yard (gardens-far)."""
from gardens_far import Night, build_far
from gardens_moon import moonlight
from panel_camera import PanelCamera

from .garden import MOON_AT

NIGHT = Night(moon=(*MOON_AT, 36), ridges=((9.0, 296, 14), (15.0, 280, 16), (24.0, 266, 14)))


def build(camera, look_only=False):
    small = build_far(PanelCamera(), NIGHT)
    moonlight()
    return small
