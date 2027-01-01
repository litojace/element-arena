"""Pillow Port's places. The dock is seen from a higher eye with a wider lens
(heights-dock.ts's own view), the rest by the comic's own."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
DOCK = PanelCamera(eye=0.95, focal=1200.0)
VIEWS = {"panel": PANEL}
