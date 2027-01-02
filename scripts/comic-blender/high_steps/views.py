"""Three looks at the High Steps, each from a little above a fighter's head,
so that every tread shows its top (scenery/paint/high-steps.ts, climb.ts). The
far land is the town's own panel: its cones stand far down behind them.

`ring`: the old festival ring. `stair`: the Terrace stair from its foot.
`climb`: the first flight of the whole climb."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
RING = PanelCamera(eye=1.535, focal=2300.0, horizon=250.0)
STAIR = PanelCamera(eye=1.72, horizon=240.0)
CLIMB = PanelCamera(eye=1.59, horizon=240.0)
VIEWS = {"panel": PANEL, "ring": RING, "stair": STAIR, "climb": CLIMB}
# Where the smaller pictures lie (backdrops/high-steps.ts).
WINDOWS = {"plug": (1660, 1940, 100, 420), "shut": (1590, 2700, 236, 836), "running": (1590, 2700, 236, 836)}


def on(camera, unit, row, z=0.0):
    """The point of level ground (or of a shelf `z` high) that shows there,
    and how large a picture unit is at it."""
    away = camera.away_at(row, z)
    return (*camera.spot(unit, away), away / camera.focal)
