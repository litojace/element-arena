"""The comic's pictures of the Lagoon Court (trails_end/pictures.py says how
to read this). The tide that comes in is drawn in steps (tide_in.py)."""

TIDE, SCALE = (0, 590, 3600, 310), 0.8   # the floor from the wall's foot down (backdrops/shallows.ts), and its pixels a unit
WETS, WATERS = 6, 2
WET = {f"shallows-wet-{n}": (f"wet-{n}", (1440, 124), 80) for n in range(1, WETS + 1)}
WATER = {f"shallows-return-{n}": (f"return-{n}", (2880, 248), 70) for n in range(1, WATERS + 1)}
PICTURES = {"shallows-court": ("court", (2880, 720), 70), "shallows-island": ("island", (2880, 720), 70), **WET, **WATER}
SOFT = {"shallows-court-soft": ("shallows-court", 14)}
OPAQUE = ()
