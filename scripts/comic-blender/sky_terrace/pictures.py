"""The comic's pictures on the Sky Terrace (trails_end/pictures.py says how to
read this)."""

FULL = (2880, 720)
PICTURES = {
    "sky-terrace-far": ("far", FULL, 74),
    "sky-terrace-mid": ("mid", FULL, 74),
    "sky-terrace-night-far": ("night_far", FULL, 74),
    "sky-terrace-night": ("night", FULL, 74),
    "sky-terrace-fires": ("fires", FULL, 76),
    "sky-terrace-glow": ("glow", FULL, 72),
    "sky-terrace-edge": ("edge", FULL, 74),
    "sky-terrace-pier": ("pier", (560, 900), 78),
}
LIT = {"glow": ("alight", "night")}  # lamplight.py
GOLDEN = 0.7
SMOOTH = ("sky-terrace-glow",)
CUT = {"sky-terrace-pier": (1530, 0, 560, 900)}
SOFT = {}
OPAQUE = ("sky-terrace-far", "sky-terrace-night-far")
