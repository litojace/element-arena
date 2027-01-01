"""The comic's pictures of Pillarfoot's well (trails_end/pictures.py says how
to read this)."""

PICTURES = {}
for _name in ("dry", "full", "night"):
    PICTURES[f"well-{_name}"] = (_name, (2880, 720), 68)
    PICTURES[f"well-{_name}-lip"] = (f"{_name}-lip", (2880, 720), 68)
SOFT = {}
OPAQUE = ("well-dry", "well-full", "well-night")
