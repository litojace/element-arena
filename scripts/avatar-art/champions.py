"""
The library's champions painted from the rig's own parts, each with a pose, an
angle, a light and a place of its own. Rows of paint.py's AVATARS; their cutouts are cut.ts's POSES.
"""
import champion_scenes as scenes
from champion_faces import topsy_turvy
from champion_props import hung_on_branch
from coat import fur
from recipe import Avatar, Body

BODIES = {
    "mossloth": Body(ink=(0.27, 0.21, 0.12), flesh=None, shade=(0.46, 0.42, 0.34)),
}

AVATARS = {
    70: Avatar(
        "mossloth", scenes.forest_roof, 1.60, 187, -122, tilt=180, rim=(0.50, 0.56, 0.36), outline=1,
        face=topsy_turvy, coat=fur(70, (384, 365), depth=0.2), bare=("flame",), front=hung_on_branch,
    ),
}
