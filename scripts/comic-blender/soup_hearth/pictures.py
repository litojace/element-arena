"""The comic's pictures the soup kitchen makes (trails_end/pictures.py says how
to read this). Its flames are a picture of their own: they flicker. So is a
puff of its steam, which steam.py draws."""
from .steam import BOX

PICTURES = {"soup-hearth": ("mid", (2880, 720), 72), "soup-hearth-fire": ("fire", (480, 240), 80),
            "soup-steam": ("steam", (240, 400), 84)}
CUT = {"soup-hearth-fire": (1100, 560, 480, 240), "soup-steam": BOX}
SOFT = {}
OPAQUE = ("soup-hearth",)
