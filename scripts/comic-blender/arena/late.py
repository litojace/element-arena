"""The arena after the fight: a low sun from the west."""
import trailkit  # noqa: F401
import model

from . import bowl


def build(camera, look_only=False):
    bowl.build(camera)
    model.sun(way=(0.64, 0.58, -0.46), energy=3.9, colour="#ffb877", angle=0.05)
    model.sky("#a294e4", 0.55)
    return camera
