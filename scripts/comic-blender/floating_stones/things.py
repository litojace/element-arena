"""What stands on the floating stones: the trail map's own houses, trees and
lamps, each as tall as the comic's picture has it, and cloud round their foot."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from cloud_floor import heap
from heights import palette as P, props
from kinds import CLOUDSEA, THING
from kit import Shape

# How tall each is at size 1.
TALL = {"tree": 0.96, "lamp": 0.86, "house": 0.97}


def stand(camera, mesh, unit, row, tall, of, turn=0.0, index=THING, mirror=False, sink=0.0):
    """A mesh `of` high at size 1, `tall` of the picture's units high there."""
    away = camera.away_at(row)
    k = tall * away / camera.focal / of
    x, y = camera.spot(unit, away)
    return kit.stand(mesh, (x, y, -sink * k), k, turn, index, mirror)


def tree(camera, spot, tall, seed):
    tones = (P.TEAL_LEAF, P.VIOLET_LEAF)[seed % 2]
    return stand(camera, props.puff_tree(tones, seed), *spot, tall, TALL["tree"], index=THING)


def crystals(camera, stone, u, down, size, seed):
    """Amethysts in a stone's front face, `down` under its lip."""
    x, y = (float(p) for p in stone.on(camera, u, math.sqrt(1 - u * u) * 0.985))
    kit.stand(props.crystals(seed), (x, y - 0.02, -down), size, 0.4 * u, THING)


def cotton(camera, unit, row, size, away, seed):
    """Cloud drawn up before a stone's foot: its middle there, `size` half its
    width in the picture, so far away."""
    k = away / camera.focal
    x, y = camera.spot(unit, away)
    kit.stand(heap(seed, 0.30), (x, y, camera.eye + (camera.horizon - row) * k), 1.25 * size * k, 0.3 * (seed % 5 - 2), CLOUDSEA)


def fence(camera, stone, spots, tall, seed=3):
    """Posts and two rails along spots (u, v) on a stone."""
    s, r = Shape("fence", seed), np.random.default_rng(seed)
    posts = []
    for u, v in spots:
        x, y = (float(p) for p in stone.on(camera, u, v))
        h = tall * stone.scale(camera, v)
        posts.append((x, y, h))
        lean = r.uniform(-0.04, 0.04) * h
        s.use(props.wood(len(posts))).tube([(x, y, -0.05), (x + lean, y, h * 0.96), (x + lean, y, h)], [0.075 * h, 0.066 * h, 0.040 * h], 9)
    for up in (0.42, 0.80):
        for (x0, y0, a), (x1, y1, b) in zip(posts, posts[1:]):
            m = r.uniform(-0.03, 0.03) * a
            s.use(props.wood(1)).tube([(x0, y0 - 0.05 * a, up * a + m), ((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * a, up * (a + b) / 2 - 0.02 * a), (x1, y1 - 0.05 * b, up * b - m)], 0.036 * a, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def crook(camera, spot, tall, lean):
    """A shepherd's crook stood in the turf, its top `lean` across."""
    away = camera.away_at(spot[1])
    k = away / camera.focal
    x, y = camera.spot(spot[0], away)
    r, h = 0.12 * tall * k, tall * k
    top = (x + lean * k, y, h - r)
    hook = [(top[0] - r + r * math.cos(a), y, top[2] + r * math.sin(a)) for a in np.linspace(0, 1.32 * math.pi, 16)]
    s = Shape("crook").use(props.wood(1)).tube([(x, y, -0.04), ((x + top[0]) / 2 + 0.01 * h, y, top[2] / 2), top, *hook[1:]], [0.021 * h] * 14 + [0.019 * h] * 2 + [0.016 * h] * 2, 9)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
