"""Pangrove's dig among the Old Columns: eleven of its twelve neat holes, in
rows. Their places are the comic's (scenery/paint/holes.ts, HOLES): the
Echoes come up out of them there. The twelfth is the panel's own prop.
"""
import trailkit  # noqa: F401
import model
from panel_camera import TALL, WIDE

from pit import dig

# Each hole's middle (share of the frame) and size, the farthest row first.
HOLES = (
    (0.345, 0.752, 0.11), (0.4, 0.748, 0.11), (0.455, 0.75, 0.11), (0.51, 0.747, 0.11), (0.565, 0.751, 0.11),
    (0.737, 0.8, 0.15), (0.435, 0.806, 0.16), (0.497, 0.803, 0.16), (0.558, 0.807, 0.16),
    (0.315, 0.888, 0.22), (0.69, 0.892, 0.22),
)
HALF_WIDE, HALF_TALL = 440, 88  # a hole of size 1 as the frame shows it


def build(camera, look_only=False):
    for i, (across, down, k) in enumerate(HOLES):
        away = float(camera.away_at(down * TALL))
        unit = camera.focal / away                    # a Blender unit there, across
        row = camera.focal * camera.eye / away ** 2   # and away from us
        dig(camera, across * WIDE, away, HALF_WIDE * k / unit, HALF_TALL * k / row, 0.6, seed=i + 2, bank=0.8, stones=44, reach=1.4)
    model.sun()
    model.sky()
    return camera
