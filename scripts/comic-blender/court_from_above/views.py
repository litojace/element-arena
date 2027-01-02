"""Where we lie on the wall of the court, looking down at its shell: high over
the near side, the far wall out of the picture (`shallows-below`)."""
import math
from dataclasses import dataclass

from lagoon_court.floor import MIDDLE
from well.views import OverTheRim

AWAY = 15.9  # from the middle of the shell


@dataclass(frozen=True)
class OverTheCourt(OverTheRim):
    """The well's own camera, not pressed flat, the shell's middle on `row`."""
    down: float = math.radians(41)
    squash: float = 1.0
    row: float = 408.0

    @property
    def away(self):
        return AWAY

    def ray(self, unit, row, ahead):
        """The point that shows at a place of the picture, so far ahead: from
        the shell's middle."""
        c, s = math.cos(self.down), math.sin(self.down)
        up, on = -(row - self.row) / self.focal * ahead, ahead - self.away
        return (unit - 1800) / self.focal * ahead, on * c + up * s, -on * s + up * c


ABOVE = OverTheCourt()
VIEWS = {"panel": ABOVE}
OUT = -MIDDLE[1]  # the court is built round its shell here: moved so that its middle is the origin
# What of its sand shows, across and away (the court's own numbers), and how
# close together its points lie: as fine as its picture is.
SEEN = {"panel": ((-12.6, 12.6), (MIDDLE[1] - 4.2, MIDDLE[1] + 4.9), 0.0085),
        "near": ((-5.2, 5.2), (MIDDLE[1] - 0.3, MIDDLE[1] + 4.9), 0.0045)}
