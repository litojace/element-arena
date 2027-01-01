"""Where everything in Crabalot's sandcastle kingdom stands, in the game's px.
The floor is 1600 x 900; all of this is outside it, for nothing on it is solid."""
# The castle's back wall, and its towers: middle, front, how wide, how high, how
# many battlements stand round its top.
WALL = dict(back=-62, front=-12, high=40, merlon=26, gap=18, tooth=13)
TOWERS = (
    (-44, -6, 92, 84, 9), (300, -20, 74, 74, 8), (800, -20, 128, 104, 12), (1300, -20, 74, 74, 8), (1644, -6, 92, 84, 9),
    (-44, 990, 84, 56, 9), (1644, 990, 84, 56, 9),
)
# The low walls along both sides: how far out, how wide, how high, and the small
# bucket towers on them: how wide, how high, how many battlements, and where.
SIDE = dict(out=14, wide=40, high=18)
TURRET = dict(wide=62, high=40, teeth=7)
TURRETS = (190, 400, 610, 800)
# The keep that stands behind the gate, each tower further back and taller.
KEEP = ((690, -118, 78, 66, 8), (910, -118, 78, 66, 8), (800, -140, 104, 96, 10), (800, -140, 62, 138, 7))
# Tide pools on the beach, outside the floor: middle, half as wide, half as deep.
POOLS = ((-250, 250, 130, 66), (-520, 560, 190, 90), (1850, 330, 130, 70), (2150, 620, 170, 80), (330, 1060, 190, 54), (1190, 1080, 230, 58))
BOAT = (-220, 690)
BUCKET = (1790, 700)
# The sea: its near foam, and where the great wave stands, far out.
SHORE, WAVE = -150, -186
