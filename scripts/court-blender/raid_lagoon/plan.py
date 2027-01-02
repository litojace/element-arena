"""Where everything in Crabalot's sandcastle kingdom stands, in the game's px.
The floor is 1600 x 900; all of this is outside it, for nothing on it is solid."""
# The castle's back wall: its back and front, how high, and its battlements.
WALL = dict(back=-62, front=-12, high=42, merlon=30, gap=20, tooth=16)
# Towers out of the big bucket: middle, front, how wide, how high, battlements.
TOWERS = (
    (-34, -6, 78, 80, 7), (300, -20, 80, 74, 7), (800, -20, 132, 104, 10), (1300, -20, 80, 74, 7), (1634, -6, 78, 80, 7),
    (-34, 990, 78, 58, 7), (1634, 990, 78, 58, 7),
)
# The low walls along both sides: how far out, how wide, how high, and the small
# bucket towers on them: how wide, how high, how many battlements, and where.
# Its battlements stand on the outer edge, one every `step`.
SIDE = dict(out=10, wide=40, high=20, merlon=36, step=43, tooth=12)
TURRET = dict(wide=56, high=40, teeth=6)
TURRETS = (190, 400, 610, 800)
# The curb toward us. Its top begins on the floor's very edge (row 900).
CURB = dict(back=912, front=944, high=12)
# The keep that stands behind the gate, each tower further back and taller.
KEEP = ((690, -118, 78, 66, 7), (910, -118, 78, 66, 7), (800, -140, 104, 96, 9), (800, -140, 62, 138, 6))
# Tide pools on the beach, outside the floor: middle, half as wide, half as
# deep. The first two are joined by a channel the water cut.
POOLS = ((-236, 262, 104, 56), (-424, 470, 138, 62), (-330, 884, 58, 24), (1936, 452, 92, 44), (2080, 838, 168, 72), (330, 1142, 190, 46), (1250, 1160, 120, 34))
CHANNEL = (-270, 300), (-306, 372), (-370, 424)
# The moat he dug round the castle: how far out from the walls its middle runs.
MOAT = dict(left=-50, right=1650, front=990, out=66, half=11)
# Low dunes with grass on them: middle, how wide, how many tufts.
DUNES = ((-610, 96, 190, 7), (-900, 640, 220, 8), (-560, 1040, 170, 5), (2290, 250, 200, 7), (2420, 640, 190, 6), (1760, 1100, 130, 4), (-170, 60, 70, 3))
# Its toys are one child's: the bucket is as big as the towers it made.
BOAT = (-244, 690)
BUCKET = (1796, 640)
# A driftwood plank over the moat: its two ends.
PLANK = (-74, 566), (-166, 578)
SPADE = (1752, 752), (1930, 712)
PARASOL = (1872, 196)
TOWEL = (1846, 262)
# The sea: its near foam, where it meets the sky, and the great wave on that line.
SHORE, HORIZON = -150, -200
CREST = dict(at=1190, left=880, right=560, high=168)
