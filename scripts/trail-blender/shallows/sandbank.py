"""The edge of Crabalot's sand court at the idol's foot, where the trail ends:
a bank patted flat from the causeway to the steps, battlements on its two wings
and a tower out of the bucket at each end, the way in between them left open."""
from kinds import LITTLE
from sandcastle import high, px

from built import Built
from raid_lagoon import castle, molded

DEEP = 0.62  # how far it reaches down: the tide never lays its foot bare
TOP = 0.05
TOWER, TALL, TEETH = 50, 78, 6  # px
MERLON, GAP, TOOTH = 17, 11, 9
WAY_IN = 1.05  # half of what the wings leave open before the stair


def sandbank(terrain, x, back, wide):
    """From a landmark's foot (`back`) to the road's far edge, `wide` across."""
    near = float(terrain.road_y(x)) + float(terrain.road_half(x)) + 0.02
    x0, x1, middle = x - wide / 2, x + wide / 2, (near + back) / 2
    body = molded.bank("sandbank", px(x0, middle), px(x1, middle), (back - near) * 100, high(DEEP + TOP), 23, bricked=True)
    body.location.z = -DEEP
    top = high(TOP)
    for side in (-1, 1):
        cx, front = px(x + side * (wide / 2 - 0.12), near + 0.10)
        castle.tower(f"bank-tower-{side}", cx, front, TOWER, TALL, TEETH, 60 + side)
        shells(cx, front, side)
        last, step = cx - side * (TOWER / 2 + GAP + MERLON / 2), MERLON + GAP
        for k in range(int((abs(last - x * 100) - WAY_IN * 100) / step) + 1):
            at = last - side * k * step
            molded.tooth(f"bank-{side}-{k}", at, px(0, near + 0.12)[1], 0, MERLON, 11, top - 1, top + TOOTH, 700 + 40 * side + k)


def shells(x, front, side):
    """Pressed into the tower's face."""
    s = Built(f"bank-shells-{side}")
    castle.shell(s, x, front + 1, TALL * 0.44, 13, castle.SHELLS[side > 0])
    s.done(index=LITTLE).visible_shadow = False
