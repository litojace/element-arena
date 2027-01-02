"""The Peaks' packed ash underfoot, paler where feet go."""
import trailkit  # noqa: F401
import land_sheet
import numpy as np
from noise import mix, rgb, smooth
from peaks import palette as P

import world_noise as wn


def ground(name, near, far, trodden, seed, wide=0.68, lie=None, rest=1.0):
    """From `near` to `far` ahead. `trodden(x, y, broad)`: how much feet have
    worn it there, 0 to 1. `lie(x, y, z)`: the land's own shape under it.
    `rest`: how light the ash is where nobody treads."""
    y, u = np.geomspace(near, far, 700), np.linspace(-1, 1, 1400)
    x, y = (u[None] * y[:, None] * wide).astype(np.float32), (y[:, None] * np.ones_like(u)[None]).astype(np.float32)
    n = lambda size, s, o=4: wn.at(x, y, size, seed + s, o)
    broad, mid, fine = n(1.9, 0), n(0.45, 1), n(0.09, 2)
    trod = trodden(x, y, broad)
    z = (broad - 0.5) * 0.05 + (mid - 0.5) * 0.030 * (1 - 0.6 * trod) + (fine - 0.5) * 0.010
    colour = mix(rgb(P.ASH_DARK), rgb(P.ASH), smooth(0.30, 0.62, mid * 0.6 + broad * 0.4))
    colour = mix(colour, rgb(P.ASH_LIT), np.clip(trod * 0.75, 0, 1)) * ((0.92 + 0.16 * fine) * (rest + (1 - rest) * np.clip(trod * 1.3, 0, 1)))[..., None]
    land_sheet.stand(name, x, y, lie(x, y, z) if lie else z, colour)
