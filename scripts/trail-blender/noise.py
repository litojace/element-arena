"""Noise and easing for the pictures the land wears."""
import cv2
import numpy as np

F = np.float32


def rgb(h):
    """A #rrggbb colour as three numbers, 0 to 1."""
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    t = np.asarray(t, F)
    if t.ndim == 2:
        t = t[..., None]
    return a * (1 - t) + b * t


def fbm(shape, cells, seed, octaves=5):
    """Cloudy noise, 0 to 1, over a picture of `shape` (rows, columns);
    `cells` (down, across) is how many blobs its first layer has."""
    r, out, total, amp = np.random.default_rng(seed), np.zeros(shape, F), 0.0, 1.0
    for i in range(octaves):
        size = [int(c * 2 ** i) + 3 for c in cells]
        if size[0] > shape[0] * 2 or size[1] > shape[1] * 2:
            break
        out += amp * cv2.resize(r.random(size).astype(F), shape[::-1], interpolation=cv2.INTER_CUBIC)
        total += amp
        amp *= 0.5
    return np.clip(out / total, 0, 1)


def wave(xs, seed, length, octaves=3):
    """A line of hills over the points xs, -1 to 1, `length` apart."""
    r, out, total = np.random.default_rng(seed), np.zeros_like(xs, F), 0.0
    for i in range(octaves):
        amp = 0.5 ** i
        out += amp * np.sin(xs * 2 ** i * 2 * np.pi / length + r.uniform(0, 6.28)) * (0.75 + 0.25 * np.sin(xs * 1.7 / length + r.uniform(0, 6.28)))
        total += amp
    return out / total


def to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_screen(c):
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - 0.055)
