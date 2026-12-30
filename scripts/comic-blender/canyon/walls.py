"""Echo Canyon's walls: red rock in beds and ledges, leaning back, with
shoulders that step out from either side by turns. Measured in the cast's own
units, built `SMALL` as large so the kit's rock keeps its grain."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from noise import mix, rgb, smooth, to_linear
from vale import far as trail_far
from vale import palette as P

import world_noise as wn
from standing import faces_of

F = np.float32
SMALL = 0.3
NEAR, FAR = 3.5, 64.0
HALF = 3.5            # from the way's middle to a wall's foot
TALL = 8.0
# Where a shoulder steps out on each side: how far away, how far out, how long.
SHOULDERS = {-1: ((11.0, 0.9, 2.0), (22.0, 1.1, 3.5), (41.0, 1.3, 6.0)), 1: ((9.0, 0.7, 1.8), (16.5, 1.2, 2.8), (31.0, 1.2, 4.5), (56.0, 1.2, 7.0))}


def middle(y):
    """The way winds a little, and comes out before the Coliseum's gate."""
    return 0.55 * np.sin((FAR - np.asarray(y)) * 0.13) * smooth(FAR, 30, y)


def foot(side, y):
    """The wall's foot, across."""
    out = sum(k * np.exp(-np.abs((y - at) / long) ** 3) for at, k, long in SHOULDERS[side])
    return middle(y) + side * (HALF + 0.35 - out)


def weathering(y, z, side):
    """What rain and frost have cut into the rock, as how far back it goes:
    thin beds with a groove under each, and cracks that run down through a few
    of them. It is there from the foot up, where the cast stands before it."""
    n = lambda across, tall, seed, octaves=4: wn.at(y / across, z / tall + side * 9, 1.0, seed, octaves)
    bed = z / 0.46 + (n(5.0, 9.0, 331) - 0.5) * 2.2
    part = bed - np.floor(bed)
    groove = np.exp(-(((part - 0.12) / 0.07) ** 2)) * smooth(0.36, 0.60, n(1.3, 0.8, 332))
    shelf = 0.10 * (part - 0.5) * smooth(0.40, 0.62, n(1.8, 1.2, 333))
    split = np.exp(-(((n(1.1, 4.5, 334, 3) - 0.5) / 0.012) ** 2)) * smooth(0.44, 0.58, n(1.6, 1.8, 335))
    chips = (n(0.16, 0.22, 336) - 0.5) * 0.05
    return 0.10 * groove + shelf + 0.13 * split + chips


def wall(side):
    y = np.geomspace(NEAR, FAR, 1500)[None].astype(F)
    up = (-0.02 + 1.02 * np.linspace(0, 1, 480)[:, None] ** 1.5).astype(F)
    y, up = np.broadcast_arrays(y, up)
    high = TALL * (0.86 + 0.30 * wn.at(y, y * 0 + side * 3, 6.0, 301))
    z = up * high
    n = lambda across, tall, seed, octaves=5: wn.at(y / across, z / tall + side * 9, 1.0, seed, octaves)
    ribs = (n(1.5, 9.0, 302) - 0.5) * 1.5 + np.abs(np.sin(y * 2.3 + n(2.0, 6.0, 303) * 7)) * 0.16 + (n(0.35, 1.2, 304, 4) - 0.5) * 0.26
    sway = n(7.0, 50.0, 305) - 0.5
    ledges = sum(k * smooth(at - 0.10, at + 0.10, up + sway * 0.10) for at, k in ((0.24, 0.38), (0.50, 0.55), (0.74, 0.45)))
    skirt = 0.42 * smooth(0.07, -0.02, up) ** 1.5 * (0.6 + 0.8 * n(1.1, 3.0, 306))
    back = 0.10 * z + ledges + ribs * smooth(-0.02, 0.05, up) + weathering(y, z, side) * smooth(0.0, 0.035, up) - skirt
    x = foot(side, y) + side * back
    stone = mix(rgb("#cf9160"), rgb(P.ROAD_LIT), n(0.8, 0.8, 307))
    bare = smooth(0.005, 0.045, up + (n(0.6, 0.6, 308) - 0.5) * 0.045)
    tint = np.concatenate([to_linear(stone), bare[..., None]], -1).reshape(-1, 4)
    co = np.stack([x, y, z], -1).reshape(-1, 3) * SMALL
    faces = faces_of(x.shape)
    o = kit.stand(kit.raw_mesh("canyon-wall", co, faces, material(), tint), (0, 0, 0), index=GROUND)
    top = np.stack([np.stack([x[-1] + side * d, y[-1], z[-1] + 0.1 * (d > 0)], -1) for d in (0.0, 0.4, 14.0)]).astype(F)
    grass = np.broadcast_to(np.append(to_linear(rgb(P.GRASS)), F(0)), (top.shape[0] * top.shape[1], 4))
    lid = kit.stand(kit.raw_mesh("canyon-top", top.reshape(-1, 3) * SMALL, faces_of(top.shape[:2]), material(), grass), (0, 0, 0), index=GROUND)
    return o, lid


_made = []


def material():
    if not _made:
        _made.append(trail_far._material())
    return _made[0]


def let_the_sun_in(*parts):
    """The west wall would keep the whole floor in its shade. Late light comes
    over it here: what throws shade is set further back, so that
    the wall lies in it and only a strip of the floor along its foot."""
    for o in parts:
        o.visible_shadow = False
    y = np.linspace(NEAR, FAR, 200)
    tall = 7.4 + 0.9 * wn.at(y[None], y[None] * 0, 3.0, 310)[0]
    x = foot(-1, y) - 7.0
    co = np.stack([np.stack([x, y, 0 * y], -1), np.stack([x, y, tall], -1)]) * SMALL
    o = kit.stand(kit.raw_mesh("shade", co.reshape(-1, 3), faces_of((2, 200)), material(), np.ones((400, 4))), (0, 0, 0), index=THING)
    o.visible_camera = o.visible_diffuse = o.visible_glossy = False
