"""Inside the Observatory, seen by a champion's own eye from where its front
wall would be. The room is a round of radius R about (0, MIDDLE): its far wall
meets the floor on row 742, its widest place on row 889."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
R, MIDDLE = 3.02, 4.90
RING = 1.02      # how high the dome's ring lies
DOME = 2.35      # how much higher its crown
