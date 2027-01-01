"""Where everything on and round Lumiwick's campsite stands, in the game's px.
The floor is 1600 x 900, the worn tops of a volcano's basalt columns; all of
this is outside it, for nothing on it is solid."""
from cumulus import heaps

# The columns: from one to the next across, how far a middle strays from its
# place, and how far a big one pushes its neighbors' seams out.
COLUMN, STRAY, PUSH = 132, 36, 26
# The camp's stones have broken off this far from the floor's sides (px, from and
# to), each at a slant of its own (radians at most).
WORN, SLANT = (5, 20), 0.16
# Beyond the floor they stand a little higher, where the camp is (px up: least, and
# how much more), as far out as this; in front they go down in steps.
# How much higher or lower a few of the floor's tops stand.
UNEVEN = 4.0
SHELF = dict(low=19, more=6, side=250, back=215)
STEPS = ((70, -34), (160, -92), (270, -165), (420, -250))
# Past the shelf at the sides they go down this far out, until the clouds close over them.
SINKS, FALL = 125, 1.35
# What lies under it all, drawn px up.
LEVEL, BELOW = -300, -480
# Logs to sit on: middle, half as long, radius, turned (degrees, 90 = toward us).
LOGS = ((-84, 205, 135, 25, 86), (-104, 640, 130, 24, 95), (1692, 190, 130, 25, 93), (1704, 730, 125, 24, 85), (560, -74, 120, 23, 2), (1062, -76, 120, 23, -2))
# His tent: where its door is, half as wide, how high, how deep.
TENT = dict(x=236, y=-62, half=118, high=150, deep=150)
KETTLE, GLOW = (812, -118), 75      # and how strong its coals light what is near
WOODPILE = (1420, -84)
PACK = (1235, -78)
# Left: his snack corner (a crate with a bowl of marshmallows, two sticks against
# it, a mug), a blanket over the log's end beside it (x, y, half as long; how the log leans), and
# further down his ukulele, leaning on a log's end beside his boots.
SWEETS, BLANKET, LEAN = (-142, 425), (-81, 232, 42), 0.107
UKULELE, BOOTS = (-100, 748), (-172, 742)
# Right: the chopping block with its axe, split wood round it, logs still to
# split, a lantern on the log behind it; further up a bucket of water.
STUMP, UNSPLIT = (1706, 470), (1776, 566)
SPLIT = ((1652, 506, 24), (1676, 534, -32), (1722, 542, 8), (1650, 462, 75))
BUCKET = (1752, 306)
LAMPS = ((1120, -128, 0), (1704, 694, 50))      # x, y, how far up it stands
# What grows in the stone's joints keeps this far from all of that (x, y, px).
KEPT = ((*SWEETS, 84), (-54, 462, 44), (-82, 290, 60), (-132, 250, 46), (-34, 250, 46), (*UKULELE, 60), (BOOTS[0], BOOTS[1] + 12, 62), (*STUMP, 74), (*UNSPLIT, 62), (1680, 520, 66), (BUCKET[0], BUCKET[1] + 12, 62))
# Poles with a string of pennants between them: x, y.
POLES = ((-38, -150), (470, -172), (1130, -172), (1640, -150))
POLE = 168
# The crater's lip behind the camp, and the lake of fire down in it.
LIP = -205
CRATER = dict(x=800, y=-690, wide=760, deep=330, up=-215)
# Clouds laid by hand: in front of the camp, and close against its lowest
# columns at both sides and the back's two corners.
FRONT = ((-60, 1120, 320, 74, 1.5), (300, 1130, 330, 70, 1.4), (700, 1120, 330, 74, 1.5), (1100, 1130, 330, 70, 1.4), (1500, 1120, 320, 74, 1.5))
SIDE = ((-350, 1105, 250, 130, 1.6), (-385, 940, 205, 133, 1.8), (-420, 800, 300, 160, 2.0), (-352, 610, 190, 110, 1.6), (-400, 455, 260, 151, 1.95),
        (-356, 290, 200, 116, 1.7), (-425, 130, 310, 162, 2.0), (-358, -40, 200, 116, 1.65), (-392, -190, 250, 142, 1.9), (-372, -350, 225, 128, 1.75),
        (-300, -490, 220, 128, 1.65), (-170, -640, 200, 119, 1.4))
BANKS = heaps((*FRONT, *SIDE, *((1600 - x + 12, y + 25, wide, deep, tall) for x, y, wide, deep, tall in SIDE)))
