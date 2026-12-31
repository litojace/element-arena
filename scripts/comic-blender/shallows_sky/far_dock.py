"""The bay from Driftdock: the idol far out on its reef, rocks to both sides
(shallows-far)."""
from .bay import Bay, build_bay

BAY = Bay(idol=(1930, 532, 330), rocks=((1445, 517, 26), (1620, 520, 22), (2236, 521, 38), (2450, 516, 22)))


def build(camera, look_only=False):
    return build_bay(camera, BAY)
