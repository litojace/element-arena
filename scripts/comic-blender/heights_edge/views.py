"""Over the edge of Pillow Port, looking down: the eye line is far above the
picture, so that the turf opens out and only cloud lies under it."""
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=5.4, focal=5000.0, horizon=-1098.0)
VIEWS = {"panel": PANEL}
