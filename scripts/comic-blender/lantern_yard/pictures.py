"""The comic's pictures of the Lantern Yard and its gate (trails_end/pictures.py
says how to read this)."""

PICTURES = {"gardens-yard": ("yard", (2880, 720), 72), "gardens-gate": ("gate", (2880, 720), 72),
            "gardens-yard-posts": ("posts_light", (2880, 592), 76), "gardens-yard-hung": ("hung_light", (1264, 576), 76)}
LIT = {"posts_light": ("posts", "yard"), "hung_light": ("hung", "yard")}  # lamplight.py
CUT = {"gardens-yard-posts": (0, 160, 3600, 740), "gardens-yard-hung": (640, 180, 1580, 720)}  # YARD_LIGHTS, scenery/gardens-lights.ts
GOLDEN = 0.85
SOFT = {}
OPAQUE = ()
