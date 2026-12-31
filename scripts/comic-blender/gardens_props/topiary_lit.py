"""The cat with Duskveil's lantern low on its right (gardens-topiary-lit)."""
from teahouse_row.lamps import burn

from . import topiary


def build(camera, look_only=False):
    topiary.stand()
    x, y, z = topiary.E.at(860, 600)
    burn((x, y - 0.32, z), 5.0, 0.05)
    topiary.night()
    return topiary.E.camera
