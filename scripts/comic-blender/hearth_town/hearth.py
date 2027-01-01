"""Behind the first house's open door: a boarded room and its hearth, cold or
burning, and the door's two leaves."""
import math

import bpy
import trailkit  # noqa: F401
import kit
from kinds import FIRE, THING
from kit import Shape, hue, timber
from lantern_yard.lamps import glow

from . import openings, stuff
from .fire import blaze
from .masonry import THICK, opening, reveal, rubble

BACK = 0.78          # how far in the hearth's wall stands
MOUTH, HIGH = 0.155, 0.40   # half its fireplace's width, how tall


def room(s, h):
    d, half, tall = h.door
    openings.ring(s, d, 0.0, half, tall, 0.085, 11, 0.045)
    reveal(s, d, 0.0, half - 0.004, tall - 0.004, THICK + 0.06, stuff.dressed()[1])  # (just proud of the wall's own cut edge)
    x0, x1, y0 = d - half - 0.25, d + half + 0.25, THICK + 0.04
    n = 11
    for i in range(n):  # the floor's boards run in from the step
        s.use(stuff.wood(("#8a5a3a", "#9c6a44", "#7d5034")[i % 3])).box((x0 + (x1 - x0) * (i + 0.5) / n, BACK / 2, 0.012), ((x1 - x0) / n - 0.006, BACK + 0.1, 0.03), 0.004)
    for x, y, turn in ((x0, y0, 1), (x1, BACK, -1)):  # its side walls, their faces inward
        s.move((x, y, 0), (0, 0, turn * math.pi / 2))
        rubble(s, lambda z: (0, BACK - y0), 0, 1.2, 0.10, 0.19)
        s.use(stuff.mortar()).box(((BACK - y0) / 2, 0.05, 0.6), (BACK - y0, 0.03, 1.2), 0.002)
    s.move()
    s.box(((x0 + x1) / 2, (y0 + BACK) / 2, 1.2), (x1 - x0, BACK - y0 + 0.1, 0.03), 0.002)
    s.move((0, BACK, 0))
    rubble(s, lambda z: (x0, x1), 0, 1.2, 0.10, 0.19, [opening(d, 0.03, MOUTH, HIGH)])
    s.use(stuff.dark()).box((d, THICK + 0.06, 0.6), (x1 - x0, 0.03, 1.2), 0.002)
    openings.ring(s, d, 0.03, MOUTH, HIGH, 0.07, 7, 0.05)
    s.use(stuff.wood("#8a5a3a")).box((d, -0.07, HIGH + 0.155), (2 * MOUTH + 0.34, 0.16, 0.05), 0.010)
    s.move()
    logs(s, d, BACK - 0.02)


def logs(s, x, y):
    s.use(timber("#6e4a34", "#3a2620"))
    for a, b, z in ((-0.12, 0.11, 0.055), (-0.10, 0.13, 0.060)):
        s.tube([(x + a, y - 0.02 + b * 0.2, z), (x + b, y - 0.05 - a * 0.2, z + 0.012)], 0.030, 9)
    s.tube([(x - 0.09, y - 0.07, 0.115), (x + 0.10, y + 0.0, 0.125)], 0.027, 9)


def leaves(s, h):
    """The left one folded back against the wall outside, the right one
    swung into the room."""
    d, half, tall = h.door
    s.move((d - half - 0.045, -0.055, 0), (0, 0, math.radians(-154)))
    half_leaf(s, half, tall, stuff.wood(h.wood))
    s.move((d + half - 0.02, THICK + 0.07, 0), (0, 0, math.radians(97)))
    half_leaf(s, half, tall, stuff.wood(h.wood))
    s.move()


def half_leaf(s, wide, tall, wood):
    """Half of an arched door, its hinge at the origin, out along +x."""
    spring = tall - wide
    top = lambda x: spring + math.sqrt(max(0.0, wide ** 2 - (wide - x) ** 2))
    n = 4
    for i in range(n):
        a, b = wide * i / n + 0.003, wide * (i + 1) / n - 0.003
        s.use(wood).slab([(a, 0.03), (b, 0.03), (b, top(b)), ((a + b) / 2, top((a + b) / 2)), (a, top(a))], -0.018, 0.018)
    s.use(stuff.iron())
    for z in (0.17, 0.46):
        s.box((wide * 0.46, 0, tall * z), (wide * 0.92, 0.046, 0.028), 0.004)


def stand(h, spot, k, burning, flames=True):
    """`flames` off: only its coals glow, for a fire the comic moves itself."""
    x, y, z = spot
    s = Shape("open-hearth", 3)
    room(s, h)
    leaves(s, h)
    openings.step(s, h.door[0], h.door[1])
    kit.stand(s.mesh(), spot, k, index=THING)
    if burning:
        fire(x + h.door[0] * k, y + BACK * k, z, flames)


def fire(x, y, z, flames=True):
    made, spot, size = (blaze(1), (x, y - 0.07, z + 0.10), (0.42, 0.42, 0.34)) if flames else (coals(), (x, y - 0.05, z), 1)
    kit.stand(made, spot, size, 0, FIRE).visible_shadow = False
    glow((x, y - 0.22, z + 0.26), 9, "#ff9a3c", 0.10)
    glow((x, y - 0.55, z + 0.62), 10, "#ffb052", 0.16)
    spill(x, y - BACK, z)


def coals():
    """Embers in and over the logs, gold at the heart and red at the ends."""
    s, n = Shape("coals", 5), 90
    for i in range(n):
        far = s.rnd.uniform(-1, 1)
        heat = (1 - abs(far)) * s.rnd.uniform(0.5, 1.3)
        low, lit, glow = ("#ff9a34", "#ffd070", 0.58) if heat > 0.62 else ("#c83a18", "#ff7a2c", 0.44) if heat > 0.25 else ("#4a2018", "#a8381c", 0.16)
        s.use(hue(low, second=lit, glow=glow, mottle=0.4, worn=0, vary=0.1))
        size = s.rnd.uniform(0.007, 0.016)
        s.ball((far * 0.105, s.rnd.uniform(-0.05, 0.03), 0.035 + s.rnd.uniform(0, 0.085) * (1 - far * far)), size, (s.rnd.uniform(0.9, 1.7), 1, s.rnd.uniform(0.6, 1)), 1)
    return s.mesh()


def spill(x, y, z):
    """The firelight that falls out over the step, fanned by the doorway."""
    light = bpy.data.lights.new("firelight", "SPOT")
    light.energy, light.color, light.shadow_soft_size = 3200, kit.linear("#ffa850")[:3], 0.10
    light.spot_size, light.spot_blend = math.radians(104), 0.8
    o = bpy.data.objects.new("firelight", light)
    o.location, o.rotation_euler = (x, y + 0.45, z + 0.72), (math.radians(70), 0, math.pi)
    o.visible_glossy = False
    bpy.context.scene.collection.objects.link(o)
