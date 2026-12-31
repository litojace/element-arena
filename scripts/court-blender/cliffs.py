"""Cliffs of the same beds as the cover: a wall along a line, seen from the
front, its top running back to the next one."""
import tools  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth, to_linear

import rock
import world_noise as wn

F = np.float32


def edge(xs, front, wander, seed, size=3.4):
    """Where a cliff's foot stands at each x: never nearer than `front`,
    headlands and bays up to `wander` deep."""
    n = wn.at(xs[None], np.full((1, xs.size), seed * 13.0, F), size, seed, 4)[0]
    k = wn.at(xs[None], np.full((1, xs.size), seed * 7.0, F), size * 0.28, seed + 1, 4)[0]
    return front + wander * (0.72 * smooth(0.30, 0.70, n) + 0.28 * smooth(0.3, 0.7, k))


def wall(name, xs, foot, z0, z1, beds, seed, *, back=2.0, fine=0.012, uneven=0.20, sandy=0.14, slope=0.16):
    """A wall whose foot runs along (xs, foot), from z0 up to about z1."""
    x = xs.astype(F)
    lip = z1 + (wn.at(x[None], np.full((1, x.size), seed * 5.0, F), 1.9, seed + 2, 3)[0] - 0.5) * 2 * uneven
    up = np.arange(0, 1.0001, fine / (z1 - z0), dtype=F)[:, None]
    z = z0 - 0.05 + up * (lip - z0 + 0.05)
    xx = np.broadcast_to(x, z.shape)
    n = lambda size, tall, k, o=4: wn.at(xx + seed * 3.7, z * size / tall + k * 9.1, size, seed + k, o)
    lump, small, grit = n(1.1, 1.3, 3), n(0.26, 0.30, 4), n(0.07, 0.05, 6)
    proud, colour = beds.at(z + (n(2.4, 2.4, 7) - 0.5) * beds.size * 0.8)
    size = z1 - z0
    out, split, near = rock.joints(xx + (n(0.9, 0.9, 5) - 0.5) * 0.45, seed, size * 0.42, size * 1.15)
    lean = slope * up + 0.10 * smooth(0.86, 1.0, up) ** 2
    y = foot + lean + 0.16 - (lump - 0.5) * 0.24 - (small - 0.5) * 0.06 - out * 0.075 - beds.size * proud * 0.30 + split * 0.10 + near * 0.07 - (grit - 0.5) * 0.02
    colour = colour * (0.90 + 0.22 * grit)[..., None] * (1 - 0.42 * split)[..., None]
    low = smooth(sandy, 0, z - z0 + (lump - 0.5) * sandy * 1.4)
    colour = mix(colour, rgb(rock.SAND), low * 0.85)
    # its top, running back
    away = np.concatenate([np.linspace(0.02, 0.4, 26), np.linspace(0.45, back, 60)]).astype(F)[:, None]
    ty = y[-1] + away
    tx = np.broadcast_to(x, ty.shape)
    m, g = wn.at(tx, ty, 0.9, seed + 8, 4), wn.at(tx, ty, 0.10, seed + 9, 4)
    tz = lip + 0.03 * smooth(0, 0.12, away) + (m - 0.5) * 0.14 * smooth(0, 0.5, away) + (g - 0.5) * 0.02 - 0.16 * smooth(back - 0.14, back, away)  # its end goes under the sand
    crown = mix(rgb(rock.CAP), rgb(rock.SAND), smooth(0.05, 0.45, away + (m - 0.5) * 0.4)) * (0.92 + 0.16 * g)[..., None]
    points = np.concatenate([np.stack([xx, y, z], -1), np.stack([tx, ty, tz], -1)])
    tint = to_linear(np.clip(np.concatenate([colour, crown]), 0, 1)).reshape(-1, 3)
    i = np.arange(points.shape[0] * x.size).reshape(-1, x.size)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    return kit.stand(kit.raw_mesh(name, points.astype(F).reshape(-1, 3), faces, rock.stone_skin(), tint), (0, 0, 0), index=THING)
