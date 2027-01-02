"""The comic's own stair (scenery/paint/ring-stair.ts), in its meters, stood
up in Blender. It was drawn through a wide lens; here the lens is the usual
long one and the depths are drawn out by as much, so every edge keeps its
row."""
from panel_camera import FOCAL, PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
EYE, WIDE_LENS = 1.55, 760.0                # its eye, meters up; its focal length
METER = PANEL.eye / EYE
DEEP = METER * FOCAL / WIDE_LENS
CLIMB, GATE = 6.2, 11.5                     # how far the first riser is, from each place


def at(across, up, into, start):
    """Meters across, up, and in from the first riser."""
    return across * METER, (start + into) * DEEP, up * METER
