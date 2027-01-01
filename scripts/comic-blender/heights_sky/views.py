"""Where the comic's camera looks over the sea of cloud from: well above it,
the eye line every place of the Heights shares."""
from cloud_floor import EYE
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=EYE)
VIEWS = {"panel": PANEL}
