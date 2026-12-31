"""The comic's pictures of what stands close on the Promenade (trails_end/
pictures.py says how to read this)."""

PICTURES = {"promenade-arch": ("arch", (640, 720), 82), "promenade-counter": ("counter", (1440, 208), 84),
            "promenade-lamp": ("lamp", (272, 640), 86), "promenade-photo": ("photo", (688, 448), 84)}
CUT = {"promenade-arch": (330, 0, 800, 900), "promenade-counter": (900, 640, 1800, 260),
       "promenade-lamp": (1890, 40, 340, 800), "promenade-photo": (1550, 260, 860, 560)}  # scenery/promenade-places.ts
SHADOW = {"promenade-lamp": (0.52, 0.958, 0.27, 0.016), "promenade-photo": (0.50, 0.958, 0.47, 0.022)}
