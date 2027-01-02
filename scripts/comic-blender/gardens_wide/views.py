"""Where the comic's camera looks over Inkwell Gardens from: high over the
lake. Today's picture says where each thing stands as `part` of the picture's
width at a depth `z`, 1 at the quay (paint/gardens-hill.ts, `at`): that is this
camera's own perspective, so a thing stands here where it stood."""
from panel_camera import FOCAL, WIDE, PanelCamera

STEP = 22.0            # how far away the depth 1 is
UNIT = STEP / FOCAL    # what one of the picture's units is there
RISE, DEEP = 96, 566   # the row the ground rises to, and how fast it falls from it

PANEL = PanelCamera(eye=DEEP * UNIT, horizon=float(RISE))
VIEWS = {"panel": PANEL}
CREST, QUAY = 2.45, 0.94  # the Yard's wall; the quay's edge


def spot(part, z):
    """The ground there: x and y."""
    return PANEL.spot(part * WIDE, z * STEP)
