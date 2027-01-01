"""Where everything on and round Snoozaku's giant bed stands, in the game's px.
The floor is 1600 x 900, the bedspread's top; all of this is outside it, for
nothing on it is solid."""
# The bedspread: a diamond's side, how far in the border runs, half its width.
DIAMOND, BORDER, BAND = 118, 64, 26
# The round in its middle, under the game's gold ring of stars (r 275), and the
# seams that go round and across it.
MIDDLE, ROUND, RINGS, RAYS = (800, 450), 275, (96, 186), 12
# The sheet turned down over the blanket, behind the floor: middle, half its depth.
FOLD = dict(y=-20, r=13)
# Pillows against the headboard: middle across, foot (y), half as wide, how high, color.
PILLOWS = (
    (150, -62, 128, 92, 0), (420, -62, 132, 98, 1), (700, -62, 130, 92, 0), (962, -62, 128, 96, 1), (1226, -62, 132, 92, 0), (1470, -62, 118, 96, 1),
    (286, -42, 84, 58, 2), (1096, -42, 86, 60, 3), (1356, -42, 70, 52, 2),
)
# The headboard: face, depth, its padded panel (up from, to), the top of its frame
# at the sides and in the middle.
HEAD = dict(x0=-58, x1=1658, front=-92, deep=26, panel=(20, 128), side=142, mid=176)
POST = dict(wide=30, knob=17)
# Long cushions down both sides: middle (out from the floor), half as wide, how high.
CUSHIONS = dict(out=30, half=23, high=24, gap=2, cuts=(-14, 214, 440, 668, 896))
RAIL = dict(out=58, wide=18, high=10)
# The blanket hangs down toward us, over the bed's foot.
HANG = dict(y=932, top=2, hem=-104, fold=13)
FOOT = dict(front=908, top=-96, low=-400)
# The clouds: how low their foot lies (drawn px up), and banks that hide what the
# bed stands on: x, y, half as wide and deep, how high (cloud lengths).
LEVEL = -270
BANKS = (
    (120, 1000, 330, 62, 1.10), (560, 1018, 300, 56, 0.95), (1000, 1010, 340, 60, 1.08), (1460, 1000, 330, 62, 0.98),
    (-300, 560, 270, 110, 1.22), (-700, 250, 260, 90, 1.2), (1880, 560, 250, 110, 1.22), (2330, 220, 260, 92, 1.2),
    (-520, 820, 260, 80, 0.9), (2120, 830, 280, 80, 0.95), (-200, 120, 130, 60, 0.7), (1800, 90, 140, 60, 0.75),
)
# On the clouds beside it: his slippers, and a stool with what he keeps by the bed.
SLIPPERS = ((-300, 512), (-176, 548))
STOOL = (1872, 520)
CLOUD_TOP = -118   # where those things stand (drawn px up)
