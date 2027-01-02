"""The pool's far side from nearer, as fine as that page shows it
(shallows-below-near): render it with --window 1080,2520,5,365 --scale 2."""
from . import below
from .views import SEEN


def build(camera, look_only=False):
    return below.build(camera, look_only, SEEN["near"])
