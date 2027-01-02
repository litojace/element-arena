"""Four looks at it. Everything is laid out in the comic's picture units
(scenery/paint/mirror-garden-*.ts): across, and the row a thing's foot is on.

`panel`: the walk. `bank`: the pond from its near bank, built a third as large
so that the hedge beyond it stays near enough for its leaves to read. `above`:
the pond from high over it, everybody the same size front and back. `gate`: the
garden from the road."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
BANK = PANEL.small(0.35)
ABOVE = PanelCamera(eye=7.7, horizon=-1500)
VIEWS = {"panel": PANEL, "bank": BANK, "above": ABOVE}
# Where the smaller pictures lie (scenery/mirror-garden-places.ts).
WINDOWS = {"pads": (380, 3220, 700, 900), "lantern": (640, 970, 330, 900)}


class Spot:
    """Where the picture shows a place on level ground, and how large there."""

    def __init__(self, camera, unit, row):
        self.away = camera.away_at(row)
        self.x, self.y = camera.spot(unit, self.away)
        self.k = self.away / camera.focal       # a picture unit, in the world's

    @property
    def on(self):
        return self.x, self.y, 0
