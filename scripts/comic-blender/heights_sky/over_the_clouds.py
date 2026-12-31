"""One hour over the sea of cloud, nothing in the way."""
import cloud_floor

from .moon import hang


def over(camera, hour, moon):
    cloud_floor.lay(camera)
    hang(camera, *moon)
    hour.light(hour.over_clouds)
    return camera
