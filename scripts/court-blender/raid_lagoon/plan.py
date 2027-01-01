"""Where everything in Crabalot's sandcastle kingdom stands, in the game's px.
The floor is 1600 x 900; all of this is outside it, for nothing on it is solid."""
# The castle's back wall: its back and front, how high, and its battlements.
WALL = dict(back=-62, front=-12, high=40, merlon=27, gap=19, tooth=14)
# Towers out of the big bucket: middle, front, how wide, how high, battlements.
TOWERS = (
    (-44, -6, 92, 84, 8), (300, -20, 76, 74, 7), (800, -20, 128, 104, 11), (1300, -20, 76, 74, 7), (1644, -6, 92, 84, 8),
    (-44, 990, 88, 58, 8), (1644, 990, 88, 58, 8),
)
# The low walls along both sides: how far out, how wide, how high, and the small
# bucket towers on them: how wide, how high, how many battlements, and where.
SIDE = dict(out=14, wide=40, high=20)
TURRET = dict(wide=62, high=42, teeth=6)
TURRETS = (190, 400, 610, 800)
# The curb toward us. Its top begins on the floor's very edge (row 900).
CURB = dict(back=912, front=944, high=12)
# The keep that stands behind the gate, each tower further back and taller.
KEEP = ((690, -118, 78, 66, 7), (910, -118, 78, 66, 7), (800, -140, 104, 96, 9), (800, -140, 62, 138, 6))
# Tide pools on the beach, outside the floor: middle, half as wide, half as deep.
POOLS = ((-262, 250, 128, 62), (-420, 560, 150, 70), (1850, 330, 126, 64), (2010, 800, 150, 66), (330, 1070, 190, 50), (1190, 1086, 230, 54))
# Its toys are one child's: the bucket is as big as the towers it made.
BOAT = (-210, 700)
BUCKET = (1772, 620)
SPADE = (1716, 730), (1900, 690)
# The sea: its near foam, where it meets the sky, and the great wave on that line.
SHORE, HORIZON = -150, -200
CREST = dict(at=1190, left=880, right=560, high=168)
