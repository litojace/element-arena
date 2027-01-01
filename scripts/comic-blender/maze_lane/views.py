"""Down a lane of the maze (paint/gardens-maze-lane.ts: EYE)."""
from panel_camera import PanelCamera

PANEL = PanelCamera(horizon=350.0)
VIEWS = {"panel": PANEL}
UNIT = 0.65 / 540  # one of the painter's own units: its eye is 540 over the ground
AHEAD = 0.65 * 2900 / 540  # how far its depth 1 is
