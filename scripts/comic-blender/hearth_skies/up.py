"""Nothing but the sky, its glow low behind the roofs (hearthhollow-sky-up)."""
from peaks_hours import DUSK


def build(camera, look_only=False):
    DUSK.light()
    return camera
