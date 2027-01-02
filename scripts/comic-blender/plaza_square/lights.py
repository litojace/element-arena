"""What shines on the square: its four lamps, the houses' windows, the strings
of bulbs from lamp to lamp. By night the windows and the bulbs are out."""
import math

import bpy
import kit
from kinds import LAMP, THING
from lantern_yard.lamps import glow

from . import borrowed
from .borrowed import SIZE
from .views import spot

from plaza import lamp as post
from plaza.house import joinery  # noqa: F401

LAMPS = ((-980, 330), (-520, 830), (520, 830), (980, 330))   # from the west end round to the east
LARGE = 1.2 * SIZE                 # plaza-surround.ts PLAZA_SCALE.lamp
FLAME, HOOK = 91 / 76 * LARGE, 112 / 76 * LARGE   # how high it burns, where a string is tied
BULBS = ("#ffd76a", "#ff9f7a", "#8fd8ff", "#c9a4ff")
SAG, APART = (0.16, 0.26, 0.16), 0.125


def lamps(power=34.0, colour="#ffb765"):
    one = borrowed.made_by(lambda: post.lamp("lamp"))
    for at in LAMPS:
        x, y = spot(*at)
        for o in borrowed.copies(one, (x, y, 0), LARGE):
            o.pass_index, o.visible_shadow = LAMP, False   # its light comes from inside it
        glow((x, y, FLAME), power, colour, 0.10)
    hide(one)


def pools(power=80.0, colour="#ff9a3e"):
    """The warm round each lamp lays on the paving, and only there: its shade
    keeps the rest off the walls."""
    for at in LAMPS:
        light = bpy.data.lights.new("pool", "SPOT")
        light.energy, light.color, light.spot_size, light.spot_blend, light.shadow_soft_size = power, kit.linear(colour)[:3], math.radians(118), 0.9, 0.05
        o = bpy.data.objects.new("pool", light)
        o.location = (*spot(*at), FLAME)
        bpy.context.scene.collection.objects.link(o)


def hide(things):
    for o in things:
        o.hide_render = True


def strings(lit):
    """They hang by their own weight."""
    line = kit.Shape("strings").use(kit.hue("#3a3040", worn=0, vary=0))
    bulbs = [kit.Shape(f"bulbs-{i}").use(kit.hue(c, rough=0.3, mottle=0.03, bump=0, worn=0, vary=0, glow=1.3 if lit else 0.0)) for i, c in enumerate(BULBS)]
    n = 0
    for (a, b), sag in zip(zip(LAMPS, LAMPS[1:]), SAG):
        (x0, y0), (x1, y1) = spot(*a), spot(*b)
        at = lambda t: (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, HOOK - 4 * t * (1 - t) * sag)
        line.tube([at(i / 24) for i in range(25)], 0.0045, 6)
        many = round(math.dist(at(0), at(1)) / APART)
        for i in range(1, many):
            x, y, z = at(i / many)
            line.tube([(x, y, z), (x, y, z - 0.016)], 0.007, 6)
            bulbs[n % 4].ball((x, y, z - 0.030), 0.0165, (1, 1, 1.25), 2)
            n += 1
    kit.stand(line.mesh(), (0, 0, 0), index=THING)
    for s in bulbs:
        o = kit.stand(s.mesh(), (0, 0, 0), index=LAMP if lit else THING)
        o.visible_shadow = False


def pane(lit):
    """A window's glass as the Plaza makes it, or with the light on behind it."""
    if lit:
        return kit.hue("#ffc978", second="#ffe3a6", rough=0.4, mottle=0.10, grain=3, bump=0, worn=0, vary=0, glow=1.0)
    return kit.hue("#7ba5cf", second="#9dc3e2", rough=0.25, mottle=0.12, grain=3, bump=0, worn=0, vary=0, glow=0.10)


def burning(evening):
    """The materials that are lights: these keep their shine."""
    glass = [m for name, m in kit.MATERIALS.items() if name.startswith(("#ffc766", "#ffdf96", "#fff6d2"))]
    bulbs = [m for name, m in kit.MATERIALS.items() if name.startswith(BULBS)]
    return [*glass, *bulbs, pane(True)] if evening else glass
