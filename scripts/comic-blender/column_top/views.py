"""From the top of the tallest of the Old Columns: the eye high over the Vale,
a wider view than on the ground."""
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=3.3, focal=2000.0, horizon=330.0)
VIEWS = {"panel": PANEL}
