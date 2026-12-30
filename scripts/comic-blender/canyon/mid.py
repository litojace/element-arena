"""Inside Echo Canyon: the dry stream bed the cast stands in, winding off
between the walls, and what has come down from them already: at their feet,
thinning to the middle."""
import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import GROUND, LITTLE, THING
from noise import mix, rgb, smooth, to_linear
from vale import palette as P
from vale import props

import world_noise as wn
from standing import BEHIND_CAST, earth, faces_of

from .views import PANEL
from .walls import FAR, NEAR, SMALL, foot, let_the_sun_in, middle, wall


def bed(x, y):
    """The floor's height and color: sand in the ripples the last flood left."""
    big, mid, fine, grain = (wn.at(x, y, size, seed) for size, seed in ((3.0, 320), (0.9, 321), (0.22, 322), (0.08, 323)))
    side = np.abs(x - middle(y)) / 3.5
    ripple = np.sin(y * 7.5 + x * 0.8 + big * 11 + mid * 3) * smooth(0.95, 0.5, side)
    z = (big - 0.5) * 0.16 + (mid - 0.5) * 0.06 + ripple * 0.010 + 0.42 * smooth(0.62, 1.15, side) ** 2
    col = mix(rgb("#c08a62"), rgb("#dcae80"), smooth(0.35, 0.65, mid * 0.6 + big * 0.4))
    col = mix(col, rgb("#a8704e"), smooth(0.7, 1.1, side + (mid - 0.5) * 0.5) * 0.6)
    col = col * (0.90 + 0.05 * ripple[..., None] + 0.12 * fine[..., None] + 0.10 * grain[..., None])
    return z, col


def lay_bed():
    y = np.geomspace(NEAR, FAR + 12, 1100)[:, None]
    x = np.linspace(-1, 1, 1500)[None] * np.maximum(5.5, 0.72 * y * np.minimum(1, 9 / y) + 1)
    x, y = (v.astype(np.float32) for v in np.broadcast_arrays(x, y))
    z, col = bed(x, y)
    kit.stand(kit.raw_mesh("bed", np.stack([x, y, z], -1).reshape(-1, 3) * SMALL, faces_of(x.shape), earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)


def on(x, y, sink=0.0):
    z, _ = bed(np.array([[x]], np.float32), np.array([[y]], np.float32))
    return x * SMALL, y * SMALL, (float(z[0, 0]) - sink) * SMALL


def fallen(r):
    """Red blocks and grey stones along both feet, clear of the middle."""
    s, grit = kit.Shape("fallen", 5), kit.Shape("grit", 6)
    pale = kit.hue("#c79a78", second="#a87456", grain=20, bump=0.5, worn=0.4, vary=0)
    for i in range(230):
        side = -1 if i % 2 else 1
        y = BEHIND_CAST + 0.3 + float(40 * r.random() ** 1.7)
        x = float(foot(side, y)) - side * (0.72 + float(abs(r.normal(0, 0.4))))
        if abs(x - float(middle(y))) < (2.9 if y < 13 else 1.75):
            continue
        q = float(r.uniform(0.05, 0.13) * (1.9 if r.random() < 0.12 else 1))
        if abs(on(x + 0.3, y)[2] - on(x - 0.3, y)[2]) > 0.24 * SMALL:
            continue  # too steep to lie on
        s.use(props.red_rock() if r.random() < 0.6 else pale).ball(tuple(np.add(on(x, y), (0, 0, q * 0.3 * SMALL))), q * SMALL, (1.25, 1, 0.85), 2, 0.5)
    for _ in range(420):
        y = float(r.uniform(4.6, 15))
        x = float(middle(y)) + float(r.normal(0, 1.9))
        q = float(r.uniform(0.010, 0.026))
        grit.use(pale).ball(on(x, y), q * SMALL, (1.3, 1, 0.7), 1, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    kit.stand(grit.mesh(), (0, 0, 0), index=LITTLE)


def build(camera, look_only=False):
    r = np.random.default_rng(64)
    west, east = wall(-1), wall(1)
    let_the_sun_in(*west)
    lay_bed()
    fallen(r)
    for i, (x, y, k) in enumerate(((-2.75, 10.3, 0.8), (2.65, 10.8, 0.75), (-2.3, 17, 0.9), (2.6, 21, 0.9))):
        kit.stand(props.bush(i % 3 + 1), on(x, y), k * SMALL, i * 1.3, THING)
    model.sun()
    model.sky()
    return camera.small(SMALL)
