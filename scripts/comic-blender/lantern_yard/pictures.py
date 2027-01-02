"""The comic's pictures of the Lantern Yard and its gate (trails_end/pictures.py
says how to read this)."""
from .posts_at import POSTS

READS = ("scripts/trail-blender/gardens/yard_lantern.py",)  # the fight's lantern, as the trail map stands it
PICTURES = {"gardens-yard": ("yard", (2880, 720), 72), "gardens-gate": ("gate", (2880, 720), 72),
            "gardens-yard-posts": ("posts_light", (2880, 592), 76), "gardens-yard-hung": ("hung_light", (1264, 576), 76)}
LIT = {"posts_light": ("posts", "yard"), "hung_light": ("hung", "yard")}  # lamplight.py
CUT = {"gardens-yard-posts": (0, 160, 3600, 740), "gardens-yard-hung": (640, 180, 1580, 720)}  # YARD_LIGHTS, scenery/gardens-lights.ts
GOLDEN = 0.85
SPARED = {name: tuple((x - 0.17 * tall, y - 0.77 * tall, x + 0.17 * tall, y - 0.51 * tall) for x, y, tall in POSTS) for name in LIT}  # their glass
SOFT = {}
OPAQUE = ()
