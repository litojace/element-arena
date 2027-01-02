"""The canyon as the comic sees it."""
from dataclasses import replace

from panel_camera import PanelCamera

PANEL = PanelCamera()
# The rock is a prop, drawn large and set smaller and farther up the sand
# (chapter-6-wall.ts), where the eye is higher over its foot than over the
# frame's own near ground: from there its top shows as deep as it is.
ROCK = replace(PANEL, horizon=426.0, eye=0.82)
VIEWS = {"panel": PANEL}
