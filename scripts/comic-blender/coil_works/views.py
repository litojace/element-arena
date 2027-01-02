"""The shed as the comic sees it. The painter's wall meets the floor only just
under the eye line, with a deck seen from above: both hold for an eye 1.6 up
that looks a little down, its horizon at row 300."""
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=1.6, horizon=300.0)
VIEWS = {"panel": PANEL}
WALL = PANEL.away_at(558)          # where the wall meets the floor
