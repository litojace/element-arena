"""The Nest from the foot of its stairs, as the comic has it
(scenery/paint/heights-nest.ts): the deck's round is seen from a little over
it, from far enough off that its back and front keep near one size. World
units: 1 is a champion's height on the deck, the deck's top is z = 0 and its
middle x = y = 0."""
from panel_camera import PanelCamera

FAR = 22.5
PANEL = PanelCamera(y=-FAR, eye=2.3625, focal=9000.0, horizon=-305.0)
VIEWS = {"panel": PANEL}
