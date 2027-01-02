"""The comic's pictures the arena makes (trails_end/pictures.py says how to
read this). The ring is the raid's, so its stone and its mosaic count too."""

READS = tuple(f"scripts/court-blender/raid_coliseum/{name}.py" for name in ("flank_plan", "ground", "mosaic", "palette", "paving", "veins"))
PICTURES = {"arena-day": ("day", (2880, 720), 68), "arena-late": ("late", (2880, 720), 68), "arena-night": ("night", (2880, 720), 68), "arena-crowd": ("crowd", (2880, 720), 68)}
SOFT = {}
OPAQUE = ("arena-day", "arena-late", "arena-night")
