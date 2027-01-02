"""The same top while the Twins argue: both coils alive."""
from . import top


def build(camera, look_only=False):
    top.stand(True)
    return camera
