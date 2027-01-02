"""The hedge with Duskveil's lantern low behind it: its light comes over the
top and round the end (gardens-hedge-lit; lamplight.py)."""
from teahouse_row.lamps import burn

from . import hedge


def build(camera, look_only=False):
    hedge.stand()
    x, y, z = hedge.E.at(1280, 20, 3.5)
    burn((x, y, z + 0.12), 7.0, 0.06)
    x, y, z = hedge.E.at(1280, -40, 2.86)  # what spills over its edge
    burn((x, y, z), 0.9, 0.10)
    x, y, z = hedge.E.at(1790, 240, 3.6)
    burn((x + 0.10, y, z), 2.2, 0.05)
    hedge.night()
    return hedge.E.camera
