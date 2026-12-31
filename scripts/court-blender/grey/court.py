"""Any court as plain grey solids: its cover on the footprints, its marks as
flat discs, a pillar for each one who stands on it. No art: a look at a layout
before its model is begun (grey.mts), and a stand-in for a model to try the
scripts with (make.mts --grey)."""
import bpy
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from light import Light

from game_view import GROUND_Y, place

LIGHT = Light(sun_colour="#ffffff", sky_colour="#ffffff", front_colour="#ffffff")
COURT, OUTSIDE = 0.50, 0.30
STONE, LIT, MARK, BOSS, RAIDER, FOE = "#d8d8d8", "#fff0b0", "#6f6f6f", "#2e2e2e", "#f4f4f4", "#8c8c8c"
# How high a block of cover stands (px), or as high as its footprint is deep allows.
TALL = 46


def lie(x, y, layout, dressed):
    """Level ground, darker outside the court, its board of tiles if it has one."""
    x0, x1, y0, y1 = layout["windows"].get("dress", layout["windows"]["court"])
    on = (x >= x0) & (x <= x1) & (y >= y0) & (y <= y1)
    tone = np.where(on, COURT, OUTSIDE)
    board = layout.get("board")
    if board:
        col = np.floor((x - x0) / (x1 - x0) * board["cols"])
        row = np.floor((y - y0) / (y1 - y0) * board["rows"])
        tone = tone + np.where(on & ((col + row) % 2 > 0), 0.05, 0.0)
    return np.zeros_like(x), np.repeat(tone[..., None], 3, -1)


def block(name, foot):
    """A box whose picture fills its footprint exactly: its front stands on the
    near edge, its top's far edge lies on the far one."""
    x, y, w, h = (foot[k] for k in "xywh")
    up = min(TALL, h * 0.55)
    (a, far, _), (b, near, top) = place(x, y + up), place(x + w, y + h, up)
    s = kit.Shape(name).use(kit.hue(STONE, vary=0))
    s.box(((a + b) / 2, (near + far) / 2, top / 2), (b - a, far - near, top), 0.0)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def turned(name, spot, profile, tone, close=True):
    """Something round standing at a spot: (px out, px up) turned about it."""
    a, b, _ = place(spot["x"], spot["y"])
    s = kit.Shape(name).use(kit.hue(tone, vary=0, mottle=0))
    s.lathe([(r / 100, float(place(0, 0, up)[2])) for r, up in profile], 48, close=close)
    return kit.stand(s.mesh(), (a, b, 0), index=THING)


def mark(name, spot):
    """A band along a reach on the floor, or a stud where there is no reach.
    The rules measure a reach round in the game's px, so it is a circle in the
    picture; only what is `flat` lies squashed as the ground does."""
    r, wide = spot.get("r") or 14, 5 if spot.get("r") else 13
    band = ((r, 0), (r, 3), (r - wide, 3), (r - wide, 0))
    o = turned(name, spot, band, MARK, close=False)
    o.scale[1] = 1 if spot.get("flat") else 1 / GROUND_Y


def stand_round(layout, part):
    """Nothing, but in a look at a layout (grey.mts): all that is known of it."""
    if not layout.get("look"):
        return
    cover(layout)
    for i, spot in enumerate(layout["marks"]):
        mark(f"mark-{i}", spot)
    for kind, tone, up in (("boss", BOSS, 120), ("raiders", RAIDER, 62), ("foes", FOE, 62)):
        for i, spot in enumerate(layout[kind]):
            r = spot["r"]
            turned(f"{kind}-{i}", spot, ((0, 0), (r, 0), (r, up * 0.8), (r * 0.6, up), (0, up)), tone)
    bpy.context.view_layer.update()


def cover(layout):
    return [block(f"cover-{i}", foot) for i, foot in enumerate(layout["cover"])]


def light_up(piece, layout):
    """A piece with its light on (a Spire zone's stairs)."""
    piece.data.materials[0] = kit.hue(LIT, vary=0)
