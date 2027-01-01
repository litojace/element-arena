"""The dream airship's deck, seen across it and from the corner you wake in.

The comic's painter works a wide lens (1200 units a metre, one metre away).
Ours is longer: at the same eye height every row of the floor still shows the
same scale, so what the painter puts z metres away stands DEEP times as far,
and nothing at the sides is drawn out."""
from panel_camera import FOCAL, PanelCamera

DEEP = FOCAL / 1200
PANEL = PanelCamera(eye=0.95)
CORNER = PanelCamera(eye=1.6)
VIEWS = {"panel": PANEL}
