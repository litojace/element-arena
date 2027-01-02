"""The comic's pictures of these skies (trails_end/pictures.py says how to
read this). Lightning is light: it stays the game's own."""

FULL, STORM = (2880, 720), (2880, 400)
PICTURES = {"hearthhollow-sky-up": ("up", FULL, 72), "hearthhollow-dusk": ("dusk", FULL, 74), "hearthhollow-storm-back": ("storm_back", STORM, 74), "hearthhollow-storm-front": ("storm_front", STORM, 74),
            "peaks-clouds-dusk": ("dusk_clouds", (2880, 360), 80), "peaks-clouds-night": ("night_clouds", (2880, 360), 80), "peaks-clouds-dawn": ("dawn_clouds", (2880, 360), 80)}
CUT = {"hearthhollow-storm-back": (0, 20, 3600, 500), "hearthhollow-storm-front": (0, 20, 3600, 500)}  # backdrops/hearthhollow.ts
THINS_LEFT = dict.fromkeys(CUT, (40, 480))  # (no panel shows that end once the storm stands)
SOFT = {}
OPAQUE = ("hearthhollow-sky-up", "hearthhollow-dusk")
