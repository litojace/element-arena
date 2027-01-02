"""What drifts in a zone's sky, painted and still: paper lanterns let go far off, and
sparks."""
import courtkit  # noqa: F401
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth

COURT_TOP = (-60, 1660, -130, 0)   # nothing here: over the court's own edge it would read as a shot


def near(layer, x, y, reach):
    """The part of the picture so near a point, and how far off it each point lies."""
    cols, rows = layer.cols()[0], layer.rows()[:, 0]
    a, b = np.searchsorted(cols, (x - reach, x + reach))
    c, d = np.searchsorted(rows, (y - reach, y + reach))
    here = slice(c, d), slice(a, b)
    return here, (cols[a:b] - x)[None], (rows[c:d] - y)[:, None], (layer.kind[here] != THING).astype(np.float32)


def lanterns(layer, img, places, paper, light):
    """Each (x, y, how wide): a paper bag wider at its top, brightest low down, where
    its candle burns; and the air round it a little lit."""
    for x, y, wide in places:
        here, u, v, open_ = near(layer, x, y, wide * 3)
        if not open_.size:
            continue
        half, tall = wide * (0.5 - 0.10 * np.clip(v / wide, -0.7, 0.7)), wide * 0.68
        body = smooth(0.7, -0.7, np.maximum(np.abs(u) - half, np.abs(v) - tall)) * open_
        halo = 0.30 * np.exp(-(u * u + v * v) / (1.25 * wide) ** 2) * open_
        tone = mix(rgb(paper), rgb(light), np.exp(-((v - tall * 0.5) ** 2 + u * u) / (0.42 * wide) ** 2))
        img[here] = mix(mix(img[here], rgb(paper), halo), tone, body * 0.92)
    return img


def sparks(layer, img, field, many, colour, seed):
    """`many` of them strewn over a field (x0, x1, y0, y1 in world px), in loose swarms."""
    chance = np.random.default_rng(seed)
    x0, x1, y0, y1 = field
    swarms = chance.uniform((x0, y0), (x1, y1), (max(3, many // 7), 2))
    for _ in range(many):
        x, y = swarms[chance.integers(len(swarms))] + chance.normal(0, 90, 2)
        r, strong = chance.uniform(1.1, 2.2), chance.uniform(0.45, 0.9)
        if COURT_TOP[0] < x < COURT_TOP[1] and y > COURT_TOP[2]:
            continue
        here, u, v, open_ = near(layer, x, y, r * 6)
        if not open_.size:
            continue
        far = np.hypot(u, v)
        dot = smooth(r + 0.6, r - 0.6, far) * strong + 0.25 * strong * np.exp(-(far / (2.6 * r)) ** 2)
        img[here] = mix(img[here], rgb(colour), np.clip(dot, 0, 1) * open_)
    return img
