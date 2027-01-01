"""The stair's last pier close by the eye, an empty brazier on it: cut out as
a thing of its own (sky-terrace-pier, by pictures.py's CUT)."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from peaks.props import brazier
from peaks_hours import DUSK

ACROSS, FOOT, SIZE = 1800, 1010, 0.96


def build(camera, look_only=False):
    x, y = camera.spot(ACROSS, camera.away_at(FOOT))
    kit.stand(brazier(False, 61), (x, y, 0), SIZE, 0, THING)
    DUSK.light()
    return camera
