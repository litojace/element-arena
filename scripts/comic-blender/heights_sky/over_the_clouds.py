"""One hour over the sea of cloud, nothing in the way."""
import cloud_floor

from .moon import hang


def over(camera, hour, moon, fog=None):
    """`fog`: what this hour's sea of fog has of its own (fog_sea.lay)."""
    cloud_floor.lay(camera, fog=fog)
    hang(camera, *moon)
    hour.light(hour.over_clouds)
    return camera
