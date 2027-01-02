"""The comic's pictures of the stair (trails_end/pictures.py says how to read
this)."""

FULL = (2880, 720)
PICTURES = {"ring-climb": ("dark", FULL, 74), "yard-gate": ("gate", FULL, 74), **{f"ring-climb-lit-{i}": (f"light_{i}", FULL, 76) for i in range(1, 5)}}
LIT = {"light_1": ("lit_1", "dark"), **{f"light_{i}": (f"lit_{i}", f"lit_{i - 1}") for i in range(2, 5)}}      # lamplight.py
SOFT = {}
OPAQUE = ()
