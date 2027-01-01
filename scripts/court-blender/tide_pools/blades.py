"""Everything thin that grows, thousands at a time: grass, reeds, leaves. Each
is a narrow strip with a dark foot and a pale tip, turned mostly toward us."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS
from noise import rgb, to_linear

from game_view import DOWN, UP

F = np.float32
UNIT = 100.0


def strips(name, root, way, wide, colour, sag=0.0, tones=(0.62, 0.95, 1.12, 1.3), index=GRASS):
    """One strip for each `root` (n, 3; units): `way` (n, 3) is from its foot
    to its tip, `wide` (n) its width, `sag` how far its middle bows up from the
    straight line. `colour` (n, 3) is of the screen, not linear."""
    n = len(root)
    side = np.stack([way[:, 2] + 1e-3, np.zeros(n), -way[:, 0]], -1)
    side /= np.maximum(np.linalg.norm(side, axis=1), 1e-6)[:, None]
    bow = np.zeros((n, 3))
    bow[:, 2] = np.linalg.norm(way, axis=1) * sag
    points, shade = [], []
    for u, w, tone in zip((0.0, 0.35, 0.72, 1.0), (0.75, 1.0, 0.72, 0.06), tones):
        middle = root + way * u + bow * (4 * u * (1 - u))
        half = side * (wide * w / 2)[:, None]
        points += [middle - half, middle + half]
        shade += [tone, tone]
    co = np.stack(points, 1)
    k = np.arange(n)[:, None] * 8
    faces = np.concatenate([k + [2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(3)], 1).reshape(-1, 4)
    col = to_linear(np.clip(colour[:, None, :] * np.array(shade)[None, :, None], 0, 1))
    me = kit.raw_mesh(name, co.reshape(-1, 3), faces, kit.tinted("blades"), col.reshape(-1, 3).astype(F))
    return kit.stand(me, (0, 0, 0), index=index)


def some(tones, n, r):
    """A color for each of `n` leaves, between a plant's shade, body and light."""
    t = r.random(n)
    a, b, c = (rgb(v) for v in tones)
    return np.where((t < 0.5)[:, None], a + (b - a) * (t * 2)[:, None], b + (c - b) * (t * 2 - 1)[:, None])


def grass(name, x, y, up, tall, tones, seed, lean=0.55, wide=1.25, shades=(0.72, 0.98, 1.12, 1.28)):
    """Blades of grass standing at game px (x, y), `up` px high, `tall` drawn px."""
    r = np.random.default_rng(seed)
    n = len(x)
    root = np.stack([x / UNIT, -y / DOWN, (up - 0.8) / UP], -1)
    a, out = r.uniform(0, 2 * np.pi, n), tall / UP * r.uniform(0.1, lean, n)
    way = np.stack([np.cos(a) * out, np.sin(a) * out * 0.6, tall / UP * r.uniform(0.7, 1.15, n)], -1)
    return strips(name, root, way, wide / UNIT * r.uniform(0.7, 1.2, n), some(tones, n, r), 0.10, shades)


def leaves(name, at, way, wide, tones, seed, index=GRASS):
    """Single leaves (units): their stalks `at`, pointing along `way`."""
    r = np.random.default_rng(seed)
    return strips(name, at, way, np.broadcast_to(wide, len(at)) * r.uniform(0.8, 1.2, len(at)), some(tones, len(at), r), 0.04, (0.86, 1.0, 1.06, 1.12), index)
