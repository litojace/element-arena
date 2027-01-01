"""The last flame in the Gardens (gardens-lantern-lit; lamplight.py)."""
from teahouse_row.lamps import amber, burn

from . import lantern


def build(camera, look_only=False):
    x, y, z = lantern.stand(True)
    burn((x, y - 0.17, z), 1.3, 0.05)
    amber(0.42)
    lantern.night()
    return lantern.E.camera
