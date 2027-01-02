"""Where everything in the calligrapher's yard stands, in the game's px. The
floor is 1600 x 900; all of this is outside it, for nothing on it is solid."""
# One tile of the board his Grasping Hands draws: the slabs keep to its rows.
TILE = 200, 180
# Old ink on the floor (middle, half as wide, half as deep), all by the walls.
WASHES = (88, 455, 58, 40), (1508, 420, 66, 44), (620, 846, 74, 30), (1010, 858, 60, 26), (1470, 500, 30, 18)
# One worn brush stroke soaked into the slabs: middle, radius, from and to (degrees).
STROKE = dict(x=1392, y=905, r=104, start=194, end=344, wide=15)
# What the wind left: how many, and how far in from the walls they lie.
PETALS = dict(many=74, deep=118)
# The studio along the back: its stone step, and where its screens stand on it.
STEP = dict(back=-96, front=-10, high=10)
SCREENS = dict(front=-26, foot=10, board=9, top=104, bay=92)
# What the lamp behind the paper throws on it, by wing and screen.
SHADOWS = {1: "in_his_pot", 6: "strolling", 2: "plum"}, {1: "writing", 6: "plum"}
HOUSE = (-60, 672), (928, 1660)      # its two wings, either side of the gate
EAVE = dict(front=-14, back=-66, low=108, high=134)
GATE = dict(x=800, half=128, front=-20, tall=118)
# What he works with, on the step before the screens.
INK_STONE = (330, -12)
BRUSH_RACK = (1270, -12)
# The low walls down both sides, and the capped piers in them.
SIDE = dict(out=14, wide=34, high=22, foot=12)
# They stand toward the garden, so that their shade stays off the floor.
PIER = dict(wide=42, high=40, off=18)
PIERS = (30, 232, 450, 668, 890)
# Small lamps on the walls and set in the front curb: outside the floor, their light too.
LAMP_PIERS = (232, 668)
FRONT_LAMPS = 170, 560, 1040, 1430
CURB = dict(back=912, front=940, high=10)
# The garden: moss islands (middle, half as wide, half as deep), a pond, stones.
ISLANDS = ((-250, 236, 130, 62), (-560, 560, 190, 86), (-236, 742, 104, 48), (1846, 300, 118, 60), (2160, 620, 210, 92), (1858, 842, 108, 46), (480, 1130, 210, 54), (1230, 1150, 170, 46))
POND = (-330, 486, 150, 66)
TREES = ((-262, 246, 1.25, 3), (2130, 640, 1.5, 8), (-600, 590, 1.5, 5))
BAMBOO = ((1800, 262), (1880, 300), (-540, 150), (2260, 250), (300, 1120), (1400, 1120))
ROCKS = ((-186, 262, 46, 30), (-176, 752, 54, 30), (-284, 762, 34, 20), (1784, 322, 40, 22), (1806, 850, 56, 32), (1904, 856, 34, 20), (-700, 540, 70, 50), (2290, 600, 72, 46), (400, 1130, 60, 34), (1310, 1150, 56, 30))
POTS = ((-150, 590, 1.0), (-206, 612, 0.8), (1762, 560, 1.0), (1816, 590, 0.85), (1750, 612, 0.7), (-140, 88, 0.8))
STEPS = ((1770, 438), (1834, 462), (1902, 452), (1968, 474), (2034, 462))
