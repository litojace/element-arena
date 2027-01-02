"""Where everything on and round Snoozaku's giant bed stands, in the game's px.
The floor is 1600 x 900, the bedspread's top; all of this is outside it, for
nothing on it is solid."""
# The bedspread: a diamond's side, how far in the border runs.
DIAMOND, BORDER = 132, 64
# The flower in its middle, inside the game's gold ring of stars (r 275): how far
# its petals reach, its heart and its inner petals, how many there are.
MIDDLE, ROUND, RINGS, PETALS = (800, 450), 262, (62, 158), 12
# The sheet turned down over the blanket, behind the floor: middle, half its depth.
FOLD = dict(y=-20, r=13)
# Pillows against the headboard: middle across, foot (y), half as wide, how high, color.
PILLOWS = (
    (150, -62, 128, 92, 0), (420, -62, 132, 98, 1), (700, -62, 130, 92, 0), (962, -62, 128, 96, 1), (1226, -62, 132, 92, 0), (1470, -62, 118, 96, 1),
    (286, -42, 84, 58, 2), (1096, -42, 86, 60, 3), (1356, -42, 70, 52, 2),
)
# The headboard: face, depth, its padded panel (up from, to), the top of its frame
# at the sides and in the middle.
HEAD = dict(x0=-66, x1=1666, front=-92, deep=26, panel=(20, 128), side=142, mid=176)
POST = dict(wide=30, knob=17)
# Two long bolsters down each side: middle (out from the floor), radius, where they lie.
BOLSTERS = dict(out=33, r=31, lie=((-20, 436), (442, 900)))
RAIL = dict(out=66, wide=18, high=10)
# The blanket hangs down toward us, over the bed's foot.
HANG = dict(y=932, top=2, hem=-104, fold=13)
FOOT = dict(front=908, top=-96, low=-400)
# The clouds: how low their foot lies (drawn px up), and banks that hide what the
# bed stands on: x, y, half as wide and deep, how high (cloud lengths).
LEVEL = -270
BANKS = (
    (-60, 985, 300, 70, 1.52), (250, 975, 330, 64, 1.40), (610, 985, 320, 70, 1.50), (980, 975, 330, 64, 1.42), (1330, 985, 320, 70, 1.52), (1680, 985, 300, 70, 1.46),
    (-290, 585, 250, 100, 1.45), (-700, 250, 260, 90, 1.2), (1890, 585, 230, 100, 1.9), (2330, 220, 260, 92, 1.2),
    (-520, 820, 260, 80, 0.9), (2120, 830, 280, 80, 0.95), (-200, 120, 130, 60, 0.7), (1800, 90, 140, 60, 0.75),
)
# On the clouds beside it: his slippers, and a stool with what he keeps by the bed.
SLIPPERS = ((-300, 512), (-176, 548))
STOOL = (1872, 520)
CLOUD_TOP = -118   # where those things stand (drawn px up)
# Bed and things thin out into the cloud they stand in (drawn px up: from, to).
SUNK = dict(bed=(-128, -196), slippers=(-106, -117), stool=(-136, -168))
