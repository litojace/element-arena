"""Small lamps let into the coping along a platform's edge, and the light they
throw on the paving: a zone's `inlay` for floors that were lit this way before."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from .paving import RIM, SQUASH

HALF = RIM / 2
# Where each lies (x, y), two along each long side and one on each short one.
PLACES = tuple((x, y) for x in (420, 1180) for y in (HALF * SQUASH, 900 - HALF * SQUASH)) + ((HALF, 446), (1600 - HALF, 446))
INWARD, REACH = 34, 118     # how far in from it the light lies brightest, and how far it reaches (px)
WARM = 1.10, 0.66, 0.16     # what it adds to each color there, of the stone's own
PANE, FRAME = 6.5, 9.5      # half as wide as the pane, and as its frame


def lamplight(p, x, y, colour, strong=1.0, inward=INWARD, reach=REACH, hung=()):
    """The paving lit by its lamps, and the lamps. `hung`: where the light of
    lanterns that hang over it lies (x, y)."""
    pools = list(hung)
    for a, b in PLACES:
        ends = a < 100 or a > 1500
        pools.append((a + inward * np.sign(800 - a), b) if ends else (a, b + inward * SQUASH * np.sign(450 - b)))
    for ia, ib in pools:
        near = np.exp(-(((x - ia) ** 2 + ((y - ib) / SQUASH) ** 2) / reach ** 2))
        colour = colour * (1 + strong * near[..., None] * np.array(WARM, np.float32))
    for a, b in PLACES:
        far = np.maximum(np.abs(x - a), np.abs(y - b) / SQUASH)
        colour = mix(colour, rgb(p.joint), smooth(FRAME + 2.4, FRAME + 0.6, far) * 0.7)
        colour = mix(colour, rgb(p.stud), smooth(FRAME + 0.5, FRAME - 0.5, far))
        glow = mix(rgb(p.crystal), rgb(p.crystal_lit), smooth(PANE, 0, far))
        bar = np.minimum(np.abs(x - a), np.abs(y - b) / SQUASH)
        glow = mix(rgb(p.joint), glow, smooth(0.5, 1.3, bar))
        colour = mix(colour, glow, smooth(PANE + 0.5, PANE - 0.5, far))
    return colour
