"""The comic's pictures of Prism Promenade's first evening and the night after
(trails_end/pictures.py says how to read this)."""

PICTURES = {"promenade-dusk-far": ("far", (2880, 720), 72), "promenade-afterglow-far": ("afterglow", (2880, 720), 72), "promenade-late-far": ("late_far", (2880, 720), 72),
            "promenade-dusk": ("dusk", (2880, 720), 74), "promenade-late": ("late", (2880, 720), 74),
            "promenade-dusk-near": ("near_light", (2608, 616), 74), "promenade-dusk-middle": ("middle_light", (1420, 380), 76), "promenade-dusk-last": ("last_light", (1728, 192), 78)}
LIT = {"near_light": ("near", "dusk"), "middle_light": ("middle", "near"), "last_light": ("last", "middle")}  # lamplight.py
CUT = {"promenade-dusk-near": (150, 0, 3260, 770), "promenade-dusk-middle": (850, 180, 1775, 475), "promenade-dusk-last": (40, 340, 2160, 240)}  # scenery/promenade-places.ts
SOFT = {}
OPAQUE = ("promenade-dusk-far", "promenade-afterglow-far", "promenade-late-far")
