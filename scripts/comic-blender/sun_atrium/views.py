"""From its doors, the window straight ahead. The hall's plan is the comic's
(scenery/paint/sun-atrium-hall.ts), in the Promenade's ground units."""
from promenade_plan import MIDDLE, looking

PANEL = looking(MIDDLE)
VIEWS = {"panel": PANEL}
BACK, COLUMNS, TALL, WALL, RUNWAY, NEAR = 2700, 1240, 860, 2050, 420, 480
ROWS = (1060, 1560, 2060, 2560)
VAULT = dict(half=COLUMNS, foot=TALL + 90, rise=560)
WINDOW = dict(up=235, r=960)
PALMS = ((-1010, 1330, 540), (1010, 1330, 540), (-1000, 2330, 520), (1000, 2330, 520))
STATUES = ((-960, 1830), (960, 1830))
FOUNTAINS = ((-1560, 1500), (1560, 1500))
BASKETS = (1310, 1810, 2310)
