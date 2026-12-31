"""The volcanic land round Candlewax Peaks: cones along the horizon, lava in
their cracks, and the crusted plain with its slow rivers. Laid out in the
picture's own units, as the comic's painters do (peaks-sky.ts), then stood far
off."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LITTLE
from kit import Shape, hue
from noise import mix, rgb, smooth, to_linear, wave

import world_noise as wn
from snow_peaks import material

F = np.float32
STEP = 2.4


def heights(u, v, cones, seed):
    """`cones`: (across, how high, half how wide at the foot)."""
    n = lambda size, s, octaves=5: wn.at(u, v, size, seed + s, octaves)
    big, mid, fine = n(300.0, 1), n(70.0, 2), n(20.0, 3, 4)
    z = (big - 0.5) * 16 + (mid - 0.5) * 7
    for i, (at, high, wide) in enumerate(cones):
        x, y = (u - at) / wide, v / (0.8 * wide)
        d, turn = np.hypot(x, y), np.arctan2(y, x)
        gully = 0.5 + 0.5 * np.sin(turn * 17 + 5 * (mid - 0.5) + i * 1.7 + d * 3)
        side = np.clip(1 - d, 0, None) ** 1.55 * (0.90 + 0.16 * gully * smooth(0.05, 0.3, d)) * (1 + 0.16 * (mid - 0.5))
        mouth = smooth(0.105, 0.05, d) * 0.10
        rim = np.minimum(side, 0.86 + 0.02 * np.sin(turn * 5 + i))
        z = np.maximum(z, high * 1.16 * (rim - mouth))
    return z.astype(F), dict(mid=mid, fine=fine)


AWAY, FOOT = 210.0, 512          # the cones, and the row they stand on
BELOW = (FOOT - 503) * AWAY / 2900  # the plain, under the eye: it meets them there


def range_of(camera, cones, seed, rock="#5e4562", lit="#a2707c", glow=1.0, deep=300, row=FOOT, away=AWAY):
    """Their foot on `row`; lava runs down each cone's near side, `glow` as
    bright (0: none)."""
    us, vs = np.arange(-160, 3760, STEP, F), np.arange(-deep, deep, STEP * 1.6, F)
    u, v = np.meshgrid(us, vs)
    z, k = heights(u, v, cones, seed)
    col = mix(rgb(rock), rgb(lit), smooth(0.35, 0.68, k["mid"] * 0.5 + k["fine"] * 0.5))
    z[0] = -deep
    j = away / camera.focal
    x0, y0 = camera.spot(1800, away)
    world = lambda a, b, c: ((a - 1800) * j + x0, b * j + y0, c * j + camera.eye - (row - camera.horizon) * j)
    i = np.arange(u.size).reshape(u.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("volcanoes", np.stack(world(u, v, z), -1).reshape(-1, 3), faces, material(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)
    if glow:
        up = lambda a, b: float(z[min(len(vs) - 1, max(0, int((b - vs[0]) / (STEP * 1.6)))), min(len(us) - 1, max(0, int((a - us[0]) / STEP)))])
        cracks(cones, world, up, glow, j, seed)


def cracks(cones, world, up, glow, j, seed):
    r = np.random.default_rng(seed)
    s = Shape("lava-cracks", seed)
    ember, gold = hue("#ff6a2c", second="#ff9a3c", glow=0.8 * glow, worn=0, vary=0), hue("#ffc85a", glow=1.0 * glow, worn=0, vary=0)
    for at, high, wide in cones:
        for lean, long in ((-0.10, 0.72), (0.16, 0.46), (0.40, 0.58), (-0.46, 0.34)):
            line, a = [], -math.pi / 2 + lean
            for i in range(26):
                d = 0.10 + long * i / 25
                turn = a + 0.10 * math.sin(i * 0.55 + lean * 20) + 0.05 * math.sin(i * 1.3)
                x, y = at + wide * d * math.cos(turn), 0.8 * wide * d * math.sin(turn)
                line.append(world(x, y, up(x, y) + 0.4))
            size = float(r.uniform(1.5, 2.2)) * high / 190
            s.use(ember).tube(line, [j * size * (1 - 0.75 * i / 25) for i in range(26)], 5)
            s.use(gold).tube([(x, y - j * size * 0.9, z) for x, y, z in line[:15]], [j * size * 0.45 * (1 - 0.7 * i / 14) for i in range(15)], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE).visible_shadow = False


def plain(camera, seed, rivers=(), below=BELOW, near=12.0, far=AWAY + 6, crust="#5a4258", lit="#8a6470"):
    """The land from under us to the cones, `below` the eye. `rivers`:
    (the row each shows on, how wide it shows, how far it winds in rows)."""
    away = np.geomspace(near, far, 420)
    units = np.linspace(-200, 3800, 1500)
    side = (units[None] - 1800) / camera.focal * away[:, None]
    x, y = (camera.x + side).astype(F), (camera.y + away[:, None] * np.ones_like(units)[None]).astype(F)
    size = below * 2.2
    mid, fine = wn.at(x, y * 0.6, size, seed, 5), wn.at(x, y * 0.6, size * 0.22, seed + 1, 4)
    z = camera.eye - below + (mid - 0.5) * below * 0.16
    col = mix(rgb(crust), rgb(lit), smooth(0.35, 0.68, mid * 0.6 + fine * 0.4))
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("lava-plain", np.stack([x, y, z.astype(F)], -1).reshape(-1, 3), faces, material(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)
    for n, river in enumerate(rivers):
        flow(camera, below, river, seed + 10 + n)


def flow(camera, below, river, seed):
    """One river: a ribbon that widens, closes under its crust and opens again."""
    row, wide, winds = river
    units = np.linspace(-150, 3750, 520)
    line = row + winds * (wave(units, seed, 900.0, 4) * 2 - 1)
    open_ = smooth(0.24, 0.44, wave(units, seed + 1, 700.0, 4)) * (0.45 + 0.8 * wave(units, seed + 2, 130.0, 3))
    height = camera.eye - below * 0.90
    on = lambda u, r: (*camera.spot(u, camera.focal * below * 0.90 / (r - camera.horizon)), height)
    for name, colour, glow, k, up in (("bank", "#c8402a", 0.55, 1.0, 0.0), ("lava", "#ff8a34", 0.95, 0.62, 0.004), ("core", "#ffd27a", 1.1, 0.24, 0.008)):
        s = Shape(f"river-{name}-{seed}").use(hue(colour, glow=glow, worn=0, vary=0))
        rows = [[on(u, r + side * wide * k * o / 2) for u, r, o in zip(units, line, open_)] for side in (1, -1)]
        s.sheet([[(x, y, z + up * below) for x, y, z in q] for q in rows])
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE).visible_shadow = False
