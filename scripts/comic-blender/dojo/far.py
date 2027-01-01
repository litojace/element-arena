"""The avenue's long glass roof and the Atrium's dome behind the fence
(dojo-far): the Mirror Garden's own, the dome nearer the middle."""
from mirror_garden.far import over_the_roofs
from promenade_hours import DOJO

from .views import DOME


def build(camera, look_only=False):
    over_the_roofs(camera, DOME)
    DOJO.light(1.1)
    return camera
