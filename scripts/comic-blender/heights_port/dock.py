"""The port's dock at standing height (heights-dock): the street comes in on
the left, its boards run out over the cloud and end under the moon. Numbers
from scenery/paint/heights-dock.ts."""
from floating_stones import stone, things, timber
from floating_stones.stone import Stone
from heights import palette as P
from heights_hours import EVENING

from .views import DOCK as VIEW

STREET = Stone(450, 706, 520, 74, 330, 83)
FROM, TO, NEAR, FAR, TOP = -4.1, -0.62, 4.15, 6.1, 0.06
MOORINGS = (-3.4, -2.5, -1.62, TO - 0.16)
COTTON = ((330, 930, 120), (735, 918, 62), (880, 944, 108), (1235, 906, 54), (1330, 938, 92), (1655, 942, 84))


def build(camera, look_only=False):
    view = VIEW
    stone.lay(view, STREET)
    clear = stone.flags(view, STREET, ((-0.98, 0.42), (0.1, 0.52), (0.62, 0.28), (0.95, 0.12)), 0.24, 12)

    def off_the_boards(u, v):
        x, y = STREET.on(view, u, v)
        return clear(u, v) & ~((x > FROM - 0.06) & (y > NEAR - 0.1) & (y < FAR + 0.1))

    stone.meadow(view, STREET, 3000 if look_only else 40_000, 0.075, off_the_boards)
    things.tree(view, (590, 672), 215, 25)
    things.house(view, (440, 676), 268, P.MINT, 21, dots=P.CREAM)
    things.house(view, (738, 690), 290, P.ROSE, 22, nightcap=True)
    things.crystals(view, STREET, 0.80, 0.30, 0.55, 2)
    timber.boards(FROM, TO, NEAR, FAR, TOP, 0.235, 37)
    timber.piles(FROM, TO, NEAR + 0.03, FAR - 0.03, TOP - 0.05, (-3.1, -2.3, -1.35, TO - 0.14), 0.15, -2.2, 41)
    timber.mooring([(x, FAR - 0.16, TOP) for x in MOORINGS], 0.46, 0.12, 5)
    things.lamp(view, (view.seen(-2.95, FAR - 0.11, TOP)[0], view.seen(-2.95, FAR - 0.11, TOP)[1]), 1.22 * view.focal / (FAR - 0.11))
    for i, (x, row, size) in enumerate(COTTON):
        things.cotton(view, x, row, size, 3.6, 840 + i)
    stone.cloud_light()
    EVENING.light()
    return view
