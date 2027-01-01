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
HORNS = ((-184, 150, 1, 1.0), (1784, 200, -1, 1.0), (-180, 690, 1, 0.84), (1780, 700, -1, 0.84))
# A round skylight on each side.
SKYLIGHTS = ((-150, 450, 62), (1750, 492, 62))
CORNERS = ((-150, -130), (1750, -130))
FRONT = ((-60, 1130, 320, 84, 1.5), (300, 1140, 330, 80, 1.4), (700, 1130, 330, 84, 1.5), (1100, 1140, 330, 80, 1.4), (1500, 1130, 320, 84, 1.5))
LEFT = ((-360, 1040, 230, 130, 1.5), (-430, 800, 330, 190, 2.1), (-350, 560, 180, 100, 1.45), (-440, 330, 340, 170, 2.2), (-372, 70, 210, 130, 1.6), (-420, -210, 300, 170, 1.9), (-300, -470, 270, 140, 1.5))
RIGHT = ((1975, 1000, 260, 150, 1.8), (1955, 720, 190, 110, 1.45), (2040, 560, 340, 190, 2.15), (1962, 250, 220, 140, 1.7), (2030, 20, 320, 160, 2.05), (1950, -230, 200, 120, 1.5), (1900, -480, 280, 140, 1.5))
BACK = ((150, -600, 300, 120, 1.3), (550, -640, 300, 120, 1.2), (1000, -640, 300, 120, 1.25), (1420, -600, 300, 120, 1.3))
BANKS = (*FRONT, *LEFT, *RIGHT, *BACK)
