"""The comic's pictures of Hearthhollow's square (trails_end/pictures.py says
how to read this)."""

FULL = (2880, 720)
PICTURES = {
    "hearthhollow-far": ("far", FULL, 74),
    "hearthhollow-mid": ("mid", FULL, 74),
    "hearthhollow-hearth": ("hearth", FULL, 72),
    "hearthhollow-night-far": ("night_far", FULL, 74),
    "hearthhollow-night-mid": ("night", FULL, 74),
    "hearthhollow-lanterns": ("hung", FULL, 74),
    "hearthhollow-lights": ("lights", FULL, 74),
    "hearthhollow-woodpile": ("woodpile", FULL, 76),
    "hearthhollow-grove": ("grove", FULL, 76),
    "hearthhollow-sky-roofs": ("roofs", FULL, 76),
}
LIT = {"hearth": ("coals", "mid"), "lights": ("festival_coals", "hung")}  # lamplight.py
GOLDEN = 0.4
BROAD = 9
SOFT = {}
OPAQUE = ("hearthhollow-far", "hearthhollow-night-far")
