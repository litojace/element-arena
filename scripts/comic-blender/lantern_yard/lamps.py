"""The yard's four great lanterns: where each stands (across, the row of its
foot, how tall it shows), unlit and lit, and Duskveil's hung on one of them."""
import trailkit  # noqa: F401
import bpy
import kit
from gardens.yard_lantern import yard_lantern
from kinds import THING
from kit import Shape

from .posts_at import POSTS
from .views import PANEL

TALL = 1.14  # the kit's, at size 1
FLAME = "#ff8e42"  # redder than the kit's, over slate blue slabs


def spots():
    for u, row, tall in POSTS:
        away = PANEL.away_at(row)
        yield (*PANEL.spot(u, away), tall * away / PANEL.focal / TALL)


def stand(states):
    """`states`: one for each post (gardens/yard_lantern.py)."""
    for i, (x, y, k) in enumerate(spots()):
        s = Shape(f"yard-lantern-{i}", i)
        yard_lantern(s, (0, 0, 0), 1.0, states[i])
        kit.stand(s.mesh(), (x, y, 0), k, index=THING)


def glow(at, power, colour="#ffb45e", size=0.06):
    light = bpy.data.lights.new("lamp", "POINT")
    light.energy, light.color, light.shadow_soft_size = power, kit.linear(colour)[:3], size
    o = bpy.data.objects.new("lamp", light)
    o.location = at
    bpy.context.scene.collection.objects.link(o)


def kindle():
    for x, y, k in spots():
        glow((x, y - 0.30 * k, 0.66 * k), 106 * k * k, FLAME)
