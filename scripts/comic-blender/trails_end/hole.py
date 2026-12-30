"""The hole the first note came up through (a prop the panels place): a pit in
the road's sand, a bank of thrown-up earth and stones round it. As long as it
is, seen this low it shows as a flat oval. Rendered as its picture lies in the
panel (chapters: bottom 5, height 22): rows 657 to 855.
"""
import trailkit  # noqa: F401
import model

from pit import dig


def build(camera, look_only=False):
    dig(camera, unit=1800, away=7.7, half_wide=0.52, half_long=1.25, deep=1.3)
    model.sun()
    model.sky()
    return camera
