"""His wall from inside the court, close to us: whoever looks over it stands
behind, shells pressed into its face (shallows-rim-front)."""
from lagoon_court import kingdom

from built import Built
from raid_lagoon import castle, molded
from shallows_dusk import dusk

from .views import PANEL

FACE, TOP = 2.4, 0.545     # how far away its face is, and how high its top
WIDE = 46
# Where a shell is pressed in: across, how far up it, how wide (px).
SHELLS = ((-112, 28, 6.5), (-67, 29, 5), (-22, 28, 6), (29, 29, 5), (74, 28, 6.5), (118, 29, 5))


def build(camera, look_only=False):
    _, front = kingdom.px(0, FACE)
    middle = front - WIDE / 2 * 0.65
    molded.bank("wall-front", (-180, middle), (180, middle), WIDE, kingdom.high(TOP), 17, bricked=True, step=0.8)
    s = Built("wall-shells")
    for k, (x, up, wide) in enumerate(SHELLS):
        castle.shell(s, x, front + 1, up, wide, castle.SHELLS[k % 3])
    s.done().visible_shadow = False
    kingdom.at_sundown("wall-front", kingdom.SHADED)
    dusk()
    return camera
