"""The comic's pictures of the Wish Wall and of Granny Maple's chair
(trails_end/pictures.py says how to read this)."""

FULL, CHAIR, BOX = (2880, 720), (446, 460), (1577, 364, 446, 460)  # BOX: chair.py
SHADE = (0.52, 0.935, 0.40, 0.055)
PICTURES = {
    "wish-wall-night-far": ("night_far", FULL, 74),
    "wish-wall-night": ("night", FULL, 76),
    "wish-wall-dawn-far": ("dawn_far", FULL, 74),
    "wish-wall-dawn": ("dawn", FULL, 76),
    "wish-wall-bare": ("bare", FULL, 74),
    "wish-wall-chair": ("chair", CHAIR, 84),
    "wish-wall-chair-near": ("chair_near", CHAIR, 84),
    "wish-wall-chair-right": ("chair_right", CHAIR, 84),
    "wish-wall-chair-right-near": ("chair_right_near", CHAIR, 84),
    "festival-kiosk": ("kiosk", (900, 760), 82),
}
CUT = {name: BOX for name in PICTURES if "chair" in name} | {"festival-kiosk": (2060, 90, 900, 760)}  # backdrops/wish-wall.ts
SHADOW = {"wish-wall-chair": SHADE, "wish-wall-chair-right": SHADE, "festival-kiosk": (0.53, 0.945, 0.40, 0.022)}
SOFT = {}
OPAQUE = ("wish-wall-night-far", "wish-wall-dawn-far")
