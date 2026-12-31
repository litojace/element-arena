"""What stands over the Lantern Yard's wall: the moon, the hills
(gardens-yard-far; the gate lays it nearer and higher)."""
from gardens_far import Night, build_far
from gardens_moon import moonlight

from .views import PANEL

NIGHT = Night(moon=(1800, 140, 53), ridges=((9.0, 455, 26), (15.0, 432, 26), (24.0, 412, 20)))


def build(camera, look_only=False):
    small = build_far(PANEL, NIGHT)
    moonlight()
    return small
