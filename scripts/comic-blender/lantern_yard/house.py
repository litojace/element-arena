"""The calligrapher's studio along the back of the yard, dark: its paper
screens under the tiled eave Inkpurr's copies sit on, and what he works with
on the step."""
from . import calligrapher

from raid_lantern_yard import plan, studio, tools

SIZE = 0.76        # beside the fight's: its eave's edge shows on the old wall's top row
SIDE = 1472        # px to each side of the middle: past both edges of the frame
MIDDLE = 800       # the middle of the fight's floor
STEP_LONG = 18 * 97
# Where his ink stone and his brushes stand: px to the side of the middle.
INK, BRUSHES = -596, 600


def build(foot):
    """`foot`: how far away the step's face stands."""
    px = lambda x: x * SIZE / 100
    back = foot + plan.STEP["front"] / 65 * SIZE
    at = lambda x: (px(x), back, 0)
    step = calligrapher.put(studio.step, at(-MIDDLE), SIZE)
    for way in (-1, 1):
        calligrapher.again(step, at(way * STEP_LONG - MIDDLE))
    calligrapher.put(lambda: studio.wing("studio", -SIDE, SIDE, {}), at(0), SIZE)
    calligrapher.put(tools.ink_stone, at(INK - plan.INK_STONE[0]), SIZE)
    calligrapher.put(tools.brush_rack, at(BRUSHES - plan.BRUSH_RACK[0]), SIZE)
