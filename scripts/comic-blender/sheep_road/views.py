"""Where the comic's camera stands: on the lane, straight before the gate."""
from panel_camera import PanelCamera
from sheep_gate.mid import GATE_X

NEARER = 2.4
PANEL = PanelCamera(x=GATE_X, y=NEARER)
VIEWS = {"panel": PANEL}
