"""The comic's pictures of these props (trails_end/pictures.py says how to
read this), and the soft shadow each lays on whatever it stands on: the
middle of it across and down the picture, how far each way, 0 to 1."""

PICTURES = {
    "square-pillar": ("pillar", (240, 608), 86), "vale-boulder": ("boulder", (700, 360), 84), "camp-dummy": ("dummy", (336, 496), 86),
    "column-top": ("column_top", (1520, 512), 84), "arena-pillar": ("arena_pillar", (1440, 590), 84), "square-door": ("door", (416, 720), 82),
}
SOFT = {}
SHADOW = {"square-pillar": (0.66, 0.955, 0.32, 0.020), "camp-dummy": (0.60, 0.966, 0.27, 0.018), "vale-boulder": (0.60, 0.925, 0.38, 0.045), "arena-pillar": (0.875, 0.945, 0.10, 0.022)}
OPAQUE = ()
