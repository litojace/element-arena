"""The painter's small tools: colours, soft steps, noise, the pen, files."""
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

F = np.float32


def hx(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    t = t[..., None] if np.ndim(t) == 2 else t
    return a * (1 - t) + b * t


def blur(a, s):
    return cv2.GaussianBlur(a.astype(F), (0, 0), float(s))


def ramp(x, stops, colours):
    c = [hx(h) for h in colours]
    return np.stack([np.interp(x, stops, [k[i] for k in c]) for i in range(3)], -1).astype(F)


def fbm(shape, across, seed, octaves=5, wide=1.0):
    """Cloudy noise, 0 to 1: `across` blobs over the width, `wide` times as
    wide as they are tall."""
    (h, w), r = shape, np.random.default_rng(seed)
    out, amp, total = np.zeros((h, w), F), 1.0, 0.0
    for i in range(octaves):
        g = r.random((int(across * wide * h / w * 2 ** i) + 3, int(across * 2 ** i) + 3)).astype(F)
        out += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        total += amp
        amp *= 0.5
    return out / total


def jump(a, f):
    """How much `a` changes from each point to its neighbours, by `f`."""
    out = np.zeros(a.shape, F)
    for ax in (0, 1):
        d = f(a, np.roll(a, 1, ax))
        d[0], d[:, 0] = 0, 0
        out = np.maximum(out, d)
    return out


def stroke(mask, width):
    """A pen line `width` pixels wide along the marked points."""
    if not mask.any():
        return np.zeros(mask.shape, F)
    away = nd.distance_transform_edt(~mask).astype(F)
    return np.clip(width / 2 + 0.6 - blur(away, 0.35 + width * 0.45), 0, 1)  # the blur rounds the steps


def save(img, alpha, name, quality, size=None):
    """Colours 0 to 1, and an alpha if it has one, as a picture file."""
    a = [img] if alpha is None else [img, alpha[..., None]]
    im = Image.fromarray((np.clip(np.concatenate(a, -1), 0, 1) * 255 + 0.5).astype(np.uint8))
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(name, quality=quality, method=6)
