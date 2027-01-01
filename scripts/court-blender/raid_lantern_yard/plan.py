"""Where everything in the calligrapher's yard stands, in the game's px. The
floor is 1600 x 900; all of this is outside it, for nothing on it is solid."""
# The floor is his attack's board: one flagstone to each of its tiles.
TILE = 200, 180
# The studio along the back: its stone step, and where its screens stand on it.
STEP = dict(back=-96, front=-10, high=10)
SCREENS = dict(front=-34, foot=10, top=86, bay=92)
HOUSE = (-60, 672), (928, 1660)      # its two wings, either side of the gate
EAVE = dict(front=-20, back=-104, low=88, high=136)
GATE = dict(x=800, half=128, front=-24, tall=104)
# What he works with, on the step before the screens.
INK_STONE = (330, -12)
BRUSH_RACK = (1270, -12)
# The low walls down both sides, and the capped piers in them.
SIDE = dict(out=10, wide=38, high=22)
PIER = dict(wide=50, high=40)
PIERS = (30, 232, 450, 668, 890)
CURB = dict(back=912, front=940, high=10)
# The garden: moss islands (middle, half as wide, half as deep), a pond, stones.
ISLANDS = ((-250, 236, 130, 62), (-560, 560, 190, 86), (-236, 742, 104, 48), (1846, 300, 118, 60), (2160, 620, 210, 92), (1858, 842, 108, 46), (480, 1130, 210, 54), (1230, 1150, 170, 46))
POND = (-330, 486, 150, 66)
TREES = ((-262, 246, 1.25, 3), (2130, 640, 1.5, 8), (-600, 590, 1.5, 5))
BAMBOO = ((1800, 262), (1880, 300), (-540, 150), (2260, 250), (300, 1120), (1400, 1120))
ROCKS = ((-186, 262, 46, 30), (-176, 752, 54, 30), (-284, 762, 34, 20), (1784, 322, 40, 22), (1806, 850, 56, 32), (1904, 856, 34, 20), (-700, 540, 70, 50), (2290, 600, 72, 46), (400, 1130, 60, 34), (1310, 1150, 56, 30))
POTS = ((-150, 590, 1.0), (-206, 612, 0.8), (1762, 560, 1.0), (1816, 590, 0.85), (1750, 612, 0.7), (-140, 88, 0.8))
STEPS = ((1770, 438), (1834, 462), (1902, 452), (1968, 474), (2034, 462))
