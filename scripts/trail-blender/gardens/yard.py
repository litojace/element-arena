"""The Lantern Yard over the gardens' wall: the yard Inkpurr is fought in
(court-blender/raid_lantern_yard), its plastered wall with capped piers and a
small lamp on every other one, its slate, and the calligrapher's studio at the
back. Every lamp is out until Inkpurr gives the light back."""
import sandcastle  # noqa: F401  (opens court-blender)
import bpy
import kit
import numpy as np

from built import Built
from raid_lantern_yard import ground, palette, plan, studio, walls
from rock import sheet

RISE = 76                  # px of height to a unit (court-blender/game_view.py)
FACE, BACK = 8, -8         # px: the wall's two faces
LAMP_UP = plan.PIER["high"] + 12
SIZE = 0.64                # the studio, beside the fight's: its roof stays under the garden's trees
BAYS = 15                  # how many screens long it is; its garden goes on past it
STUDIO_PAST, LEFT = 2.15, 1.7  # behind the gate's line, and how far left of the gate it begins
NIGHT = np.array([1.15, 1.05, 1.15], np.float32)
_lit = palette.paper, palette.lamp


def lamps_out(out):
    """Paper without a light behind it, or with one."""
    dark = lambda: kit.hue("#a59ec8", second="#8f88b8", mottle=0.08, worn=0, vary=0.02)
    palette.paper, palette.lamp = (dark, dark) if out else _lit


def has_lamp(i):
    return i % 2 == 1


def wall(name, x0, x1, high, piers, lit):
    """From x0 to x1, `high` with its tiles, a pier at each of `piers`."""
    lamps_out(not lit)
    s, px = Built(name), lambda x: x * 100
    up = high * RISE - 13
    s.use(palette.stone(True)).block(px(x0), px(x1), BACK - 3, FACE + 3, -6, 6)
    s.use(palette.plaster()).block(px(x0), px(x1), BACK, FACE, 5, up)
    s.use(palette.wood()).block(px(x0), px(x1), BACK - 1, FACE + 1, up - 4, up)
    walls.coping(s, px(x0), px(x1), BACK, FACE, up, False)
    front = plan.PIER["wide"] * 0.65 / 2
    for i, x in enumerate(piers):
        walls.pier(s, px(x), front)
        if has_lamp(i):
            walls.lamp(s, px(x), front - 14, LAMP_UP, 1.2)
    return s.mesh()


def wall_lamps(piers):
    """Where those lamps are, for the light they throw."""
    return tuple(((x, -0.30, (LAMP_UP + 12) / RISE), 3.2) for i, x in enumerate(piers) if has_lamp(i))


def slate(x0, x1, y0, y1):
    """The yard's floor, seen over the wall."""
    x, y = np.meshgrid(np.arange(x0, x1, 0.012), np.linspace(y0, y1, 160))
    ground.from_the_house = lambda _x, _y, colour: colour
    colour, up = ground.floor(((x - x0) * 100 % 1600).astype(np.float32), ((y1 - y) * 65).astype(np.float32))
    sheet("yard-slate", x, y, 0.03 + up * 0.004, np.clip(colour * NIGHT, 0, 1), index=2)


def behind(gate_x, wall_y, end, lit):
    """What shows over the wall, from the gate to the map's `end`."""
    lamps_out(not lit)
    back = wall_y + STUDIO_PAST
    slate(gate_x - LEFT - 0.4, end + 0.5, wall_y + 0.2, back + 0.05)
    there = set(bpy.data.objects)
    studio.wing("studio", 0, BAYS * plan.SCREENS["bay"], {1: "plum", 6: "in_his_pot", 9: "strolling", 12: "writing"} if lit else {})
    for o in set(bpy.data.objects) - there:
        o.location, o.scale = (gate_x - LEFT, back, 0.03), (SIZE,) * 3
