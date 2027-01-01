"""Where the comic's cameras stand at Trail's End."""
from panel_camera import PanelCamera

# The comic's own view. Every thing stands where it shows in this one, so a
# second view looks at the same place from another side.
PANEL = PanelCamera()
VIEWS = {"panel": PANEL, "east": PanelCamera(x=5.2, y=-1.2, eye=1.05, turn=0.30, horizon=440.0)}
