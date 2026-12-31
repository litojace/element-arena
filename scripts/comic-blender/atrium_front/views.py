"""Square on, over the round court. Its plan is the comic's (scenery/paint/
atrium-court.ts), in the Promenade's ground units."""
from promenade_plan import MIDDLE, looking

PANEL = looking(MIDDLE)
VIEWS = {"panel": PANEL}
ATRIUM_AT, SIZE = 1425, 1.075
LAMPS = ((-900, 1120), (900, 1120))
PALMS = ((-640, 1290, 420), (640, 1290, 420))
STATUES = ((-1290, 1240), (1290, 1240))
TREES = ((-1960, 1720, 560), (-1690, 1760, 470), (-1420, 1800, 520), (1420, 1800, 520), (1690, 1760, 470), (1960, 1720, 560))
HEDGE = dict(at=1560, high=118, out=(560, 3300))
