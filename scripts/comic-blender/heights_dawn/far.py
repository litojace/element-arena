"""The sunrise from the Nest, the sun just over the clouds, the night's moon
nearly gone (heights-dawn)."""
from heights_hours import SUNRISE
from heights_sky import over_the_clouds

MOON = (1494, 212, 44, 0.55, 0.6, ("#fffaf0", "#fdf3ea"))


def build(camera, look_only=False):
    return over_the_clouds.over(camera, SUNRISE, MOON)
