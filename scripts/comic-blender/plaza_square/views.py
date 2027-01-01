"""The Plaza's square as the story sees it: from the south, at a champion's
eye level, the wishing fountain in the middle (the world's origin).

The lens is wider than the comic's usual one: what stands here keeps the place
and the size it had in the game's own painting (paint/plaza-view.ts), and the
cast's feet and the fountain's live water with it.
"""
from panel_camera import PanelCamera

FOCAL = 1400.0
BACK = 3.803        # how far the fountain stands from us: its foot is on row 826
PANEL = PanelCamera(y=-BACK, focal=FOCAL)
VIEWS = {"panel": PANEL}

UNIT = 0.002539     # one of the painting's units at the fountain, in Blender's
NEAR = 1400.0       # how far its eye was from there, in those units


def spot(x, z):
    """Where (x, z) of the painting's own floor lies."""
    return x * UNIT, BACK * 0.935 * (1 + z / NEAR) - BACK
