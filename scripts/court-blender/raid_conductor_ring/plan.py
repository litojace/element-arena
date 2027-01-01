"""Where everything on and round the concert hall's roof stands, in the game's
px. The floor is 1600 x 900, flat copper plates; all of this is outside it, for
nothing on it is solid."""
# The plates: how wide a strip is, how long a plate in it.
STRIP, PLATE = 160, 260
# The ledge round the floor at the back and the sides: how high, how far out.
LEDGE = dict(up=16, side=238, back=206)
# The hall's front under the floor: cornice, windows, pilasters (px up).
CORNICE, FRIEZE, WINDOW, LEVEL, BELOW = (-4, -40), (-40, -96), (-128, -330), -300, -480
BAYS = 9
# Music stands that make the railing: along the back (y) and the sides (x).
STAND = dict(high=92, wide=58, apart=118, side=5)   # `side`: how many stand along each side
RAIL_BACK, RAIL_SIDE = -52, 64
# A tuning fork for a mast, its plinth, and how high it stands.
FORK = dict(x=800, y=-142, high=262, apart=42, thick=11)
# Chimneys like an organ's pipes: where, and how high each one is.
PIPES = ((430, -146, (88, 122, 154, 178, 154, 122, 88)), (1170, -146, (88, 122, 154, 178, 154, 122, 88)))
# Brass horns that let the hall's air (and its music) out: x, y, which way they look (-1 left), size.
HORNS = ((-184, 150, 1, 1.0), (1784, 200, -1, 1.0), (-180, 690, 1, 0.84), (1780, 724, -1, 0.84))
# A round skylight on each side, clear of the music stands.
SKYLIGHTS = ((-172, 440, 50), (1772, 432, 50))
# What the hall's people left on the ledge. Cable: x, y, how wide its coil is.
CABLES = ((-168, 300, 44), (1778, 826, 40), (-150, -128, 38))
# An open umbrella: x, y, how wide, which way its crown looks (-1 left), whose color.
UMBRELLAS = ((-172, 812, 54, 1, "blue"), (1775, 318, 54, -1, "yellow"))
# A violin in its open case, and buckets under the rain: x, y (and a bucket's size).
VIOLIN = (1768, 566)
BUCKETS = ((-190, 560, 1.0), (-146, 578, 0.8), (1738, -118, 1.0), (1784, -134, 0.82))
# Puddles on the ledge, never on the floor: x, y, half as wide and as deep.
PUDDLES = ((-176, 232, 46, 15), (-140, 622, 40, 14), (-170, 874, 52, 12), (1740, 240, 34, 12), (1776, 878, 40, 11), (1732, 772, 36, 13), (200, -150, 62, 15), (640, -128, 48, 12), (1010, -150, 54, 14), (1480, -130, 58, 14))


def heap(x, y, wide, deep, tall):
    """One cumulus as a heap of round heads, the highest in its middle: a bank
    that is one mound shows as a flat blob. None is higher than the fog's room."""
    heads = ((0.00, 0.10, 0.56, 1.00), (-0.42, 0.00, 0.44, 0.80), (0.40, -0.05, 0.46, 0.86), (-0.74, -0.18, 0.32, 0.56), (0.74, -0.20, 0.34, 0.60),
             (-0.20, -0.48, 0.34, 0.62), (0.22, -0.52, 0.32, 0.56), (0.16, 0.52, 0.34, 0.80), (-0.24, 0.50, 0.32, 0.72))
    return tuple((x + a * wide, y + b * deep, r * wide * 1.15, r * deep * 1.5, min(tall, 1.26) * up) for a, b, r, up in heads)


FRONT = ((-60, 1130, 320, 84, 1.25), (300, 1140, 330, 80, 1.15), (700, 1130, 330, 84, 1.24), (1100, 1140, 330, 80, 1.16), (1500, 1130, 320, 84, 1.25))
LEFT = ((-400, 1040, 230, 130, 1.2), (-470, 800, 300, 170, 1.26), (-380, 575, 170, 100, 1.05), (-500, 330, 300, 170, 1.26), (-400, 70, 200, 130, 1.1), (-480, -210, 280, 170, 1.24), (-340, -470, 250, 140, 1.1))
RIGHT = ((2015, 1000, 250, 150, 1.22), (1990, 745, 180, 110, 1.05), (2090, 540, 300, 180, 1.26), (2000, 260, 200, 130, 1.1), (2080, 20, 290, 160, 1.26), (1990, -230, 190, 120, 1.05), (1940, -480, 260, 140, 1.1))
BACK = ((150, -600, 300, 120, 1.0), (550, -640, 300, 120, 0.95), (1000, -640, 300, 120, 0.98), (1420, -600, 300, 120, 1.0))
BANKS = tuple(head for bank in (*FRONT, *LEFT, *RIGHT, *BACK) for head in heap(*bank))
