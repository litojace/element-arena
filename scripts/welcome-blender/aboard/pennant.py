"""The ship's pennant in the wind, one frame of its loop at a time: a sheet
tied to the staff's two rings, its waves running from the staff to the tip.
The last frame leads back into the first."""
import math

import comickit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import LITTLE, THING
from measure import Place

from . import paints
from .hull import HIGH

STAFF, TOP, LONG, TALL = -232.2, 292, 58, 22   # where it is tied, how long, how high there
FOOT = 157


def wave(along, turn):
    """How far the cloth is off its line, in deck units: `along` 0 at the
    staff, 1 at the tip; `turn` 0 to 1 through the loop. Tied, it can't move
    there."""
    free = min(1.0, along * 1.5) * (0.45 + 0.55 * along)
    return free * (4.6 * math.sin(math.tau * (1.25 * along - turn)) + 1.3 * math.sin(math.tau * (2.4 * along - 2 * turn) + 0.9))


def bent(turn, n=60):
    """Where each column of the cloth is: as long as when it hangs flat, a
    steep fold takes less room across."""
    x, out = 1.8, []
    for i in range(n + 1):
        t = i / n
        # up and down as it was, and to and fro a quarter turn behind
        z, y = wave(t, turn), 1.5 * wave(t, turn + 0.25)
        if out:
            _, x0, y0, z0 = out[-1]
            step = LONG / n
            x += math.sqrt(max(0.15 * step * step, step * step - (z - z0) ** 2 - 0.55 * (y - y0) ** 2))
        out.append((t, x, y, z))
    return out


def fly(turn):
    """The cloth at this moment of its loop, in place of the last one."""
    for o in [o for o in bpy.data.objects if o.name.startswith("pennant")]:
        bpy.data.objects.remove(o)
    columns, top = bent(turn), TOP - FOOT
    p = Place(STAFF, FOOT, HIGH)
    half = lambda t: TALL / 2 * (1 - 0.94 * t)
    at = lambda c, v, out=0.0: (c[1], c[2] + out, top - TALL / 2 + c[3] + half(c[0]) * v)
    s = p.shape("pennant", 1, 1.0)
    s.use(paints.fabric("ROSE")).sheet([[at(c, v) for c in columns] for v in np.linspace(-1, 1, 7)])
    s.use(paints.gold())
    for v in (-1, 1):
        s.tube([at(c, v) for c in columns], 0.42, 6)
    s.use(paints.rope())
    for v in (-0.96, 0.96):      # tied to the staff's rings
        z = top - TALL / 2 + TALL / 2 * v
        s.tube([(2.6 * math.cos(a), 2.6 * math.sin(a), z) for a in np.linspace(0, math.tau, 17)], 0.5, 6, about=(0, 0, 1))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    star(p, columns, top)


def star(p, columns, top):
    """A star on it: no words, no letters."""
    s = p.shape("pennant-star", 2, 1.0)
    xs = [c[1] for c in columns]
    lay = lambda k: tuple(np.interp(12 + k[0], xs, [c[i] for c in columns]) for i in (2, 3))
    tips = []
    for i in range(10):
        a, d = math.pi / 2 + i * math.pi / 5, 2.7 if i % 2 else 6.2
        tips.append((d * math.cos(a), d * math.sin(a)))
    put = lambda k: (12 + k[0], lay(k)[0] - 0.7, top - TALL / 2 + lay(k)[1] + k[1])
    s.use(paints.fabric("CREAM")).add([put((0, 0))] + [put(k) for k in tips], [(0, 1 + (i + 1) % 10, 1 + i) for i in range(10)])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
