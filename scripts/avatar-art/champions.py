"""
The library's champions (sets 1 to 3), each with a pose, an angle, a light and a
place of its own. Rows of paint.py's AVATARS; their cutouts are cut.ts's POSES.
"""
import champion_scenes as scenes
from champion_faces import calm_smile, sun_laugh, topsy_turvy
from champion_props import FLAME_AT, hung_on_branch, tail_light
from coat import fur, wet
from recipe import Avatar, Body, Lamp

BODIES = {
    "pyranda": Body(ink=(0.31, 0.11, 0.08), flesh=None, shade=(0.56, 0.22, 0.30)),
    "tidefin": Body(ink=(0.05, 0.22, 0.33), flesh=None, shade=(0.20, 0.42, 0.78)),
    "mossloth": Body(ink=(0.27, 0.21, 0.12), flesh=None, shade=(0.46, 0.42, 0.34)),
}

AVATARS = {
    10: Avatar(
        "pyranda", scenes.maple_dusk, 1.64, 202, 50, rim=(0.62, 0.42, 0.22),
        face=calm_smile, coat=fur(10, (110, 480)), painted_line=0.7,
        front=tail_light, lamp=Lamp(*FLAME_AT, 420, (1.0, 0.72, 0.30), 0.9),
    ),
    29: Avatar(
        "tidefin", scenes.sunlit_water, 1.86, 229, 40, tilt=5, rim=(0.16, 0.26, 0.30), outline=4,
        face=sun_laugh, coat=wet(29), bare=("backpiece", "earFar"), modeled=("flame",),
    ),
    70: Avatar(
        "mossloth", scenes.forest_roof, 1.85, 187, -229, tilt=180, rim=(0.50, 0.56, 0.36), outline=1,
        face=topsy_turvy, coat=fur(70, (384, 262), depth=0.2), bare=("flame",), modeled=("flame",), front=hung_on_branch,
    ),
}
