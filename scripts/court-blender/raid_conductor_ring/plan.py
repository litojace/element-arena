"""Where everything on and round the concert hall's roof stands, in the game's
px. The floor is 1600 x 900, flat copper plates; all of this is outside it, for
nothing on it is solid."""
from cumulus import heaps

# The plates: how wide a strip is, how long a plate in it.
STRIP, PLATE = 160, 260
# A rivet near each corner of a plate: how far in.
RIVET = {"in": 11}
# The plates in the middle, cut like an open umbrella from above, inside the
# game's copper inlay: how far its ribs reach, and how far its hem draws in between.
CANOPY = dict(at=(800, 450), r=246, panels=8, scallop=0.13)
# Signs pressed into the middle of a few plates: which, and the strip and the place
# down the floor whose plate it is (deck.py). None where a post stands.
SIGNS = (("pair", 1, 230), ("brolly", 2, 490), ("quaver", 1, 730), ("pair", 3, 740), ("quaver", 7, 150), ("brolly", 8, 290), ("pair", 8, 630), ("quaver", 6, 720), ("quaver", 2, 160))
# The ledge round the floor at the back and the sides: how high, how far out.
LEDGE = dict(up=16, side=238, back=206)
# The hall's front under the floor: cornice, windows, pilasters (px up).
CORNICE, FRIEZE, WINDOW, LEVEL, BELOW = (-4, -40), (-40, -96), (-128, -330), -270, -480
BAYS = 9
# Music stands that make the railing: along the back (y) and the sides (x).
STAND = dict(high=92, wide=58, apart=118, side=5)   # `side`: how many stand along each side
RAIL_BACK, RAIL_SIDE = -52, 64
# A tuning fork for a mast, its plinth, and how high it stands.
FORK = dict(x=800, y=-142, high=262, apart=42, thick=11)
# Chimneys like an organ's pipes: where, and how high each one is.
PIPES = ((430, -146, (88, 122, 154, 178, 154, 122, 88)), (1170, -146, (88, 122, 154, 178, 154, 122, 88)))
# Brass horns that let the hall's air (and its music) out: x, y, which way they look (-1 left), size.
HORNS = ((-184, 150, 1, 1.0), (1784, 200, -1, 1.0), (-180, 690, 1, 0.84), (1780, 736, -1, 0.84))
# A round skylight on each side, clear of the music stands.
SKYLIGHTS = ((-172, 440, 50), (1772, 432, 50))
# What the hall's people left on the ledge. Cable: x, y, how wide its coil is.
CABLES = ((-168, 300, 44), (1778, 826, 40), (-150, -128, 38))
# An open umbrella: x, y, how wide, which way its crown looks (-1 left), whose color.
UMBRELLAS = ((-172, 812, 54, 1, "blue"), (1775, 318, 54, -1, "yellow"))
# A violin in its open case, and buckets under the rain: x, y (and a bucket's size).
VIOLIN = (1768, 584)
BUCKETS = ((-190, 560, 1.0), (-146, 578, 0.8), (1738, -118, 1.0), (1784, -134, 0.82))
# Puddles on the ledge, never on the floor: x, y, half as wide and as deep.
PUDDLES = ((-176, 232, 46, 15), (-140, 622, 40, 14), (-170, 874, 52, 12), (1740, 240, 34, 12), (1776, 878, 40, 11), (1732, 772, 36, 13), (200, -150, 62, 15), (640, -128, 48, 12), (1010, -150, 54, 14), (1480, -130, 58, 14))

# Where a bank climbs the hall's foot: x, y, half as wide and as deep, how high (cloud lengths).
FRONT = ((-250, 1110, 190, 84, 1.15), (-30, 1150, 170, 76, 1.02), (190, 1120, 200, 80, 1.22), (430, 1150, 160, 72, 0.98), (640, 1125, 190, 82, 1.16), (880, 1150, 170, 74, 1.04), (1090, 1118, 200, 84, 1.24), (1330, 1150, 160, 74, 1.00), (1560, 1122, 200, 82, 1.20), (1830, 1120, 190, 84, 1.12))
# And where banks come up close beside it, the rain's side and the moon's.
BESIDE = ((-390, 860, 170, 110, 1.10), (-470, 560, 210, 130, 1.22), (-370, 330, 150, 90, 1.02), (-450, 60, 200, 120, 1.18), (1985, 700, 150, 100, 1.05), (2030, 330, 180, 120, 1.16))
BANKS = heaps((*FRONT, *BESIDE))
