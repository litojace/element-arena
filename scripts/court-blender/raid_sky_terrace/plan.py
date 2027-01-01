"""Where everything on and round Lumiwick's campsite stands, in the game's px.
The floor is 1600 x 900, the worn tops of a volcano's basalt columns; all of
this is outside it, for nothing on it is solid."""
# The columns: from one to the next across, how far a middle strays from its place.
COLUMN, STRAY = 124, 17
# Beyond the floor they stand a little higher, where the camp is (px up: least, and
# how much more), as far out as this; in front they go down in steps.
SHELF = dict(low=9, more=7, side=250, back=215)
STEPS = ((70, -34), (160, -92), (270, -165), (420, -250))
# What lies under it all, drawn px up.
LEVEL, BELOW = -300, -480
# Logs to sit on: middle, half as long, radius, turned (degrees, 90 = toward us).
LOGS = ((-96, 250, 150, 25, 86), (-104, 640, 140, 24, 95), (1698, 300, 150, 25, 93), (1704, 690, 135, 24, 85), (560, -74, 120, 23, 2), (1062, -76, 120, 23, -2))
# His tent: where its door is, half as wide, how high, how deep.
TENT = dict(x=236, y=-62, half=118, high=150, deep=150)
KETTLE = (812, -118)
WOODPILE = (1420, -84)
PACK = (1235, -78)
STUMP = (1712, 498)
SWEETS = (-138, 446)      # a crate with the marshmallows, and his sticks
LAMP = (1120, -128)
# Poles with a string of pennants between them: x, y.
POLES = ((-38, -150), (470, -172), (1130, -172), (1640, -150))
POLE = 168
# The crater's lip behind the camp, and the lake of fire down in it.
LIP = -205
CRATER = dict(x=800, y=-690, wide=760, deep=330, up=-215)
BANKS = (
    (-60, 1120, 320, 74, 1.5), (300, 1130, 330, 70, 1.4), (700, 1120, 330, 74, 1.5), (1100, 1130, 330, 70, 1.4), (1500, 1120, 320, 74, 1.5),
    (-520, 760, 240, 100, 1.4), (-640, 330, 250, 100, 1.3), (2130, 760, 240, 100, 1.4), (2250, 330, 250, 100, 1.3),
)
