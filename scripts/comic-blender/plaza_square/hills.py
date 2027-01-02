"""The country past the Plaza's last houses: two rows of wooded hills."""
import gardens_far as land
from heights_sky.moon import hang

from .views import PANEL

GREEN = dict(tones=("#5f8f5c", "#6f9f6a", "#87b07c", "#9cbf92"), woods=(("#3f7f52", "#5f9f58", "#8fc46a"), ("#3a7a60", "#5a9a74", "#86bf94"), ("#4f8a4c", "#7fb058", "#b4d478")))
RIDGES = ((2.6, 478, 26), (4.4, 452, 34))   # far_land's scale: a tenth as large and as near
MOON = (2268, 153, 44)


def stand(moon=None):
    small = PANEL.small(land.SMALL)
    land.ridges(small, land.Night(moon, RIDGES, many=430, **GREEN))
    if moon:
        hang(small, *moon)
    return small
