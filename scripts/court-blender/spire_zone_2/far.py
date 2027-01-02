"""What lies round the second zone's tower: a still turquoise sea with white
stacks in it, an arch the water cut, and reef under the surface."""
import courtkit  # noqa: F401
import numpy as np
import kit
import water
from built import at
from kinds import WATER
from noise import smooth, to_linear
from rock import Beds, Cut, Stone, arch, block, rounded

from standing import faces_of

from spire.paving import noise

from .platform import SEA

F = np.float32
CHALK = Stone(tones=("#d9dccb", "#c8ccba", "#e6e5d3", "#b9c1b2"), top="#a3b884", dust="#8aa398", crack="#5f7a7d", lit="#fbf6e4", bed=0.34, seed=12)
CUT = Cut(profile=((0, 0.10), (0.06, 0.07), (0.14, 0.0), (1, 0.10)), lumps=0.16, cracks=0.12, apart=0.7, chips=0.02, round=0.13, fine=0.030, broken=0.03, lip=0.15, facets=0.7, slope=0.12, split=0.2, dust=0.16)
# Stacks: x, y of the foot, how wide and deep (px), how high above the sea.
# Behind the platform, where the fight's title lies, there is only water.
STACKS = (
    (-132, -150, 96, 66, 96), (-236, -118, 54, 40, 44), (-395, 60, 170, 104, 176), (-520, 350, 130, 84, 120), (-190, 470, 92, 62, 86), (-268, 520, 48, 36, 34), (-820, 150, 210, 120, 220),
    (1772, 470, 100, 66, 92), (1858, 508, 50, 36, 38), (1956, -44, 124, 88, 158), (1668, -60, 62, 46, 70), (2105, 230, 176, 104, 190), (2300, -120, 150, 90, 130), (2490, 560, 190, 110, 150),
)
ARCH = ((1712, -66), (1900, -40)), 132, (0.52, 0.38)
# Where the reef comes up near the surface: x, y, half as wide and as deep (px).
REEF = ((-210, 210, 190, 90), (1800, 150, 210, 80), (-90, 690, 150, 80), (1760, 760, 200, 90), (-640, 640, 220, 100), (2240, 800, 220, 100), (500, -300, 230, 50), (1180, -420, 260, 50))
PITCH = 161              # from pier to pier of the tower's foot (spire/tower.py)
# The water's color at each depth, from what hardly covers a rock to the open sea.
DEPTHS = ((0.0, "#a4e3d2"), (0.16, "#6fccc4"), (0.42, "#43adb6"), (0.75, "#2f8ca4"), (1.0, "#2a7595"))


def spots():
    """Ovals of what stands in the water, in units: for its foam."""
    for x, y, w, d, _ in STACKS:
        a, b, _ = at(x, y - d / 2)
        yield a, b, w / 200 * 0.97, d / 130 * 0.97
    for x, y in ARCH[0]:
        a, b, _ = at(x, y)
        yield a, b, ARCH[2][0] * 1.0, ARCH[2][0] * 0.95


def deep(x, y):
    """How deep the water is, 0 to 1, at spots on the ground (px)."""
    wide, fine = noise(x, y, 520, 61, 3), noise(x, y, 90, 62, 4)
    out = 0.74 + 0.5 * (wide - 0.5) + 0.22 * (fine - 0.5)
    rise = np.zeros(x.shape, F)
    standing = [(a, b - d / 2, w * 0.5 + 62, d * 0.5 + 46, 0.62) for a, b, w, d, _ in STACKS] + [(a, b, 100, 66, 0.62) for a, b in ARCH[0]]
    for a, b, rx, ry, most in (*standing, *((*reef, 0.46) for reef in REEF)):
        rise = np.maximum(rise, most * smooth(1.25, 0.25, np.hypot((x - a) / rx, (y - b) / ry) + 0.9 * (fine - 0.5)))
    return np.clip(out - rise, 0.02, 1)


def sea():
    xs, ys = np.arange(-1020, 2622, 3.0), np.arange(1300, -760, -2.0)
    x, y = np.meshgrid(xs, ys)
    units = at(0, 0, SEA)[2]
    a, b = xs / 100, -ys / 65
    foam = water.froth(a, b, list(spots()), 0.05)
    # The tower stands in it on its piers: a little at each one's foot.
    pier = np.abs(np.mod(x + PITCH / 2, PITCH) - PITCH / 2)
    near = np.hypot(np.maximum(pier - 15, 0), np.maximum(y - 974, 0) / 0.65)
    here = (x > -30) & (x < 1630) & (y > 972)
    foam = np.maximum(foam, here * 0.62 * smooth(9, 2, near + 7 * (noise(x, y, 26, 63, 3) - 0.5)))
    tint = np.concatenate([to_linear(water.depths(deep(x, y), DEPTHS)), np.clip(foam, 0, 1)[..., None]], -1).reshape(-1, 4)
    points = np.stack([*np.meshgrid(a, b), np.full(x.shape, units)], -1).reshape(-1, 3)
    # water.pour takes so low a sheet for dry land.
    me = kit.raw_mesh("sea", points, faces_of(x.shape), water._material("sea", (1.5, 2.1), "#a6e2dc", 0.34, 0.60), tint)
    return kit.stand(me, (0, 0, 0), index=WATER)


def rocks():
    """Each stack is a few shoulders of chalk that stand together, broken off at
    heights of their own."""
    beds, foot = Beds(CHALK), SEA - 14
    for k, (x, y, w, d, tall) in enumerate(STACKS):
        r, way = np.random.default_rng(k + 5), 1 if k % 2 else -1
        # Across and away from its middle, how wide and deep (of its own), how high.
        parts = ((-0.08, 0.30, 0.66, 0.66, 1.0), (0.25, 0.10, 0.50, 0.62, 0.66), (-0.30, 0.02, 0.40, 0.52, 0.40)) if tall > 60 else ((0, 0, 1, 1, 1),)
        for n, (a, b, wide, deep_, high) in enumerate(parts):
            cx, near = x + way * a * w, y - b * d
            box = (cx - wide * w / 2, near - deep_ * d, cx + wide * w / 2, near)
            high *= float(r.uniform(0.92, 1.06))
            block(f"stack-{k}-{n}", rounded(*box, 0.52, uneven=0.16, seed=k * 3 + n), SEA + tall * high, CHALK, beds, CUT, foot=foot, seed=260 + k * 3 + n)
    feet, tall, thick = ARCH
    arch("sea-arch", feet, SEA - 14, tall, thick, CHALK, beds, seed=5)


def stand():
    sea()
    rocks()
