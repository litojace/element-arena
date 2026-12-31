"""The boulevard in the Glare (promenade-wide): the cast's road."""
import trailkit  # noqa: F401
from glass_town import street

from promenade_hours import GLARE


def build(camera, look_only=False):
    street.stand(lit=lambda d: True, home=lambda d: False)
    GLARE.light()
    return camera
