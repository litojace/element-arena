"""The comic's pictures the soup kitchen makes (trails_end/pictures.py says how
to read this). What its fire throws on it is a picture of its own, since it
flickers (glow.py). The flames and the steam are drawn by moments (sheet.py)."""
from .glow import BOX

PICTURES = {"soup-hearth": ("mid", (2880, 720), 72), "soup-hearth-glow": ("glow", (480, 208), 80)}
CUT = {"soup-hearth-glow": BOX}
SOFT = {}
OPAQUE = ("soup-hearth",)
