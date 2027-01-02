"""The town as the comic sees it from up there: the horizon lies high. The
painter's houses are 0.43 as wide as their feet lie under it, which is a kit
house a unit wide seen from 2.2 up."""
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=2.2, horizon=356.0)
VIEWS = {"panel": PANEL}
