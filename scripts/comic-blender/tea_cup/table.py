"""The table: its boards, the lamp over it and up to the left, the room's dim
night on the other side."""
import trailkit  # noqa: F401
import bpy
import model
from kinds import LITTLE, PAVING
from kit import Shape, hue
from lantern_yard.lamps import glow

from .views import lay, on, out

BOARD = 236  # how wide each is, in the picture's units


def boards():
    s = Shape("tea-table", 3)
    tones = [hue(c, second=d, wood=True, mottle=0.35, grain=9, bump=0.30, worn=0.12, vary=0) for c, d in (("#9a7058", "#6e4a3e"), ("#a67a5e", "#785244"), ("#8e6650", "#664438"))]
    _, wide, _ = on(0, 450 - BOARD)
    for i, row in enumerate((-40 + BOARD * k + BOARD / 2 for k in range(-1, 5))):
        x, y, _ = on(1800, row)
        s.use(tones[(i * 2) % 3]).box((x, y, -0.05), (6.4, wide - 0.006, 0.10), 0.010)
    lay(s, PAVING)
    s = Shape("under-table").use(hue("#1c1430", worn=0, vary=0)).box((0, 0, -0.16), (7, 3, 0.02), 0.001)
    lay(s, LITTLE)


def lamp_seen(at, wide, tall):
    """The paper lamp, only as shiny things mirror it."""
    s = Shape("lamp-mirrored").use(hue("#ffd9a0", glow=3.0, worn=0, vary=0, mottle=0.05)).box(at, (wide, tall, 0.02), 0.001)
    o = lay(s, LITTLE)
    o.visible_camera = o.visible_shadow = o.visible_diffuse = False


def light():
    glow(out((-1.25, 1.05, 1.15)), 150, "#ffb060", 0.16)
    glow(out((-0.5, 0.9, 2.6)), 62, "#ffba70", 0.12)
    for o in bpy.data.objects:  # shiny things mirror the lamp itself instead (lamp_seen)
        if o.name.startswith("lamp") and o.type == "LIGHT":
            o.visible_glossy = False
    model.sun(way=(-0.3, 0.75, -0.55), energy=0.10, colour="#ccd2ff", angle=0.3)
    bpy.data.objects["sun"].visible_glossy = False
    model.sky("#8580c4", 0.17)
