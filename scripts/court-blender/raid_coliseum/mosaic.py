"""The band of mosaic laid round the arena's middle: ram's horns, curl after
curl, in small stones that hooves have dulled and here and there torn out."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P
from .paving import roll

F = np.float32
STONE = 5.4  # px from one small stone to the next


def horns(along, off, long, big):
    """A row of curled horns: 1 on a horn, 0 beside it. `along` the band and
    `off` its middle line in px, `long` px from horn to horn, `big` px from a
    horn's heart to its rim."""
    t = along / long
    u = (t - np.floor(t) - 0.5) * long
    far, turn = np.hypot(u, off) / big, np.arctan2(off, u) / (2 * np.pi)
    coil = far * 1.55 - turn + 0.1
    return (coil - np.floor(coil) < 0.50) & (far < 1.0)


def band(out, round_, r0, r1, many, worn, missing):
    """Color of the band at each point, and how deep a lost stone's bed lies
    (0 to 1). `worn`, `missing`: noise, 0 to 1."""
    middle = (r0 + r1) / 2
    along = round_ * 2 * np.pi * middle
    # Each small stone has one color: the pattern is read at its heart.
    i, j = np.floor(along / STONE), np.floor((out - r0) / STONE)
    rows = np.floor((r1 - r0) / STONE)
    a, off = (i + 0.5) * STONE, (j + 0.5) * STONE - (r1 - r0) / 2
    long = 2 * np.pi * middle / many
    cream, dark, ochre = rgb(P.TESSERA), rgb(P.TESSERA_HORN), rgb(P.TESSERA_LINE)
    colour = mix(np.broadcast_to(cream, (*out.shape, 3)), dark, horns(a, off, long, 0.44 * (r1 - r0)).astype(F))
    line = (j < 1) | (j >= rows - 1)
    colour = mix(colour, ochre, line.astype(F))
    colour = colour * (0.94 + 0.12 * roll(i, j, 2))[..., None]
    fu, fv = along / STONE - i, (out - r0) / STONE - j
    gap = np.minimum.reduce([fu, 1 - fu, fv, 1 - fv])
    grout = smooth(0.13, 0.04, gap)
    colour = mix(colour, rgb(P.GROUT), 0.35 * grout)
    colour = mix(colour, rgb(P.SLAB_WORN), 0.26 + 0.26 * smooth(0.40, 0.68, worn))
    lost = smooth(0.625, 0.645, missing + 0.05 * (roll(i, j, 9) - 0.5))
    return mix(colour, rgb(P.GROUT) * (0.94 + 0.12 * worn[..., None]), lost * 0.9), lost
