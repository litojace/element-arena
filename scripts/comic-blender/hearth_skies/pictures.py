"""The comic's pictures of these skies (trails_end/pictures.py says how to
read this). Lightning is light: it stays the game's own."""

FULL = (2880, 720)
PICTURES = {"hearthhollow-sky-up": ("up", FULL, 72), "hearthhollow-dusk": ("dusk", FULL, 74), "hearthhollow-storm": ("storm", FULL, 74),
            "peaks-clouds-dusk": ("dusk_clouds", (2880, 360), 80), "peaks-clouds-night": ("night_clouds", (2880, 360), 80), "peaks-clouds-dawn": ("dawn_clouds", (2880, 360), 80)}
SOFT = {}
OPAQUE = ("hearthhollow-sky-up", "hearthhollow-dusk")
