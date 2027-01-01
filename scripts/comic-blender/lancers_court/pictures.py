"""The comic's pictures of the Lancer's Court (trails_end/pictures.py says how
to read this). The lances' lanes of light stay the game's own."""

PICTURES = {"lancers-court-far": ("far", (2880, 720), 74), "lancers-court": ("court", (2880, 720), 76),
            "lancers-court-rim": ("rim", (2880, 46), 84), "lancers-court-column": ("column", (460, 524), 86)}
CUT = {"lancers-court-rim": (0, 842, 3600, 58), "lancers-court-column": (1627.5, 454, 345, 393)}  # scenery/lancers-court-places.ts
SOFT = {"lancers-court-far-soft": ("lancers-court-far", 14), "lancers-court-soft": ("lancers-court", 6)}
OPAQUE = ("lancers-court-far",)
SHADOW = {"lancers-court-column": (0.46, 0.918, 0.42, 0.045)}
