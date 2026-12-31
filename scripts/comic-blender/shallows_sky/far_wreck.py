"""The bay from the Wreck: the idol nearer than from Driftdock, as today's
picture has it (shallows-far-wreck)."""
from .bay import Bay, build_bay

BAY = Bay(idol=(1926, 547, 468), rocks=((1420, 522, 34), (2255, 524, 50), (1620, 526, 26)))


def build(camera, look_only=False):
    return build_bay(camera, BAY)
