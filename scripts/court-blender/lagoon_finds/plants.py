"""Dune grass bent by the wind, its seed heads, weed the tide let go, and pebbles."""
import courtkit  # noqa: F401
import kit
import numpy as np
from noise import mix, rgb, smooth

from built import Built

from . import palette as C


def blade(spot, name, foot, reach, high, wide, deep, seed):
    """One blade: a folded strip that narrows to its tip, bent over at the end."""
    t, w = np.meshgrid(np.linspace(0, 1, 18), np.linspace(-1, 1, 5), indexing="ij")
    half = wide * (0.75 + 0.5 * t) * np.clip(1 - t ** 2.6, 0, 1)
    x = foot[0] + reach * t ** 1.9
    up = high * (t - 0.20 * (abs(reach) / high) * t ** 3.2)
    back = foot[1] + deep * t ** 1.4 - 0.5 * np.abs(w) * half
    colour = mix(rgb(C.BLADE_DEEP), rgb(C.BLADE), smooth(0.0, 0.45, t + 0.25 * np.sin(seed * 2.7)))
    colour = mix(colour, rgb(C.BLADE_TIP), smooth(0.5, 0.95, t) * 0.85)
    colour = colour * (1 - 0.16 * (w < 0))[..., None] * (1 + 0.10 * np.sin(seed * 5.1))
    return spot.skin(name, x + w * half, back, up, colour)


def grass(spot, name, across, back, wide, high, blades, seed, heads=0):
    """A clump: short and outward at its rim, tall in its middle, all of it
    leaning the way the wind goes."""
    r = np.random.default_rng(seed)
    for k in range(blades):
        t, far = r.uniform(0, 2 * np.pi), r.uniform(0, 1) ** 0.7
        out = np.cos(t) * far
        foot = across + 0.42 * wide * out, back + 0.24 * wide * np.sin(t) * far
        tall = high * (1 - 0.45 * far ** 1.5) * r.uniform(0.75, 1.05)
        blade(spot, f"{name}-{k}", foot, tall * (0.34 + 0.62 * out + r.uniform(-0.12, 0.16)), tall, r.uniform(1.6, 2.6), 6 * np.sin(t) * far, seed + k)
    s = Built(name + "-heads")
    for k in range(heads):
        x0, lean, tall = across + wide * r.uniform(-0.18, 0.2), high * (0.30 + 0.13 * k), high * r.uniform(1.06, 1.24)
        at = lambda v: spot.point(x0 + lean * v ** 2.0, back + 2, tall * (v - 0.14 * v ** 3))
        s.use(kit.hue(C.STALK, mottle=0.05, vary=0))
        s.tube([at(v) for v in np.linspace(0, 1, 12)], 0.007, 6)
        s.use(kit.hue(C.SEED, mottle=0.10, vary=0, worn=0.5))
        for j, v in enumerate(np.linspace(0.70, 1.0, 9)):
            x, y, z = at(v)
            s.ball((x + 0.013 * (-1) ** j, y, z + 0.006), 0.022 * (1.15 - 0.45 * abs(v - 0.82) / 0.18), (0.8, 0.8, 1.5), 1)
    if heads:
        s.done()


def weed(spot, across, back, long, seed):
    """A scrap of seaweed: three ribbons with a wave in them."""
    r = np.random.default_rng(seed)
    for k in range(3):
        t, w = np.meshgrid(np.linspace(0, 1, 46), np.linspace(-1, 1, 5), indexing="ij")
        turn = -0.35 + 0.36 * k
        half = 2.3 * np.sin(np.pi * np.clip(0.08 + 0.92 * t, 0, 1)) ** 0.5 * (1 + 0.25 * np.sin(t * 40 + k))
        x, y = long * (0.8 + 0.1 * k) * t, 2.6 * np.sin(t * 9 + 2 * k) + w * half
        up = 1.3 + 1.3 * np.abs(np.sin(t * 13 + k)) + 0.5 * w * np.sin(t * 24)
        colour = mix(rgb("#3f6e4c"), rgb("#93ad5a"), 0.5 + 0.45 * np.sin(t * 13 + k) - 0.2 * np.abs(w)) * r.uniform(0.95, 1.08)
        spot.skin(f"weed-{seed}-{k}", across + x * np.cos(turn) - y * np.sin(turn), back + x * np.sin(turn) + y * np.cos(turn), up, colour)


def pebbles(spot, places, seed):
    """Water-worn stones: (across, back, how big)."""
    s = Built(f"pebbles-{seed}", seed)
    for k, (x, y, size) in enumerate(places):
        s.use(kit.hue(C.PEBBLES[k % 3], second="#efe7d8" if k % 2 else "#6f6a64", mottle=0.14, vary=0, rough=0.5))
        s.ball(spot.point(x, y, size * 0.34), size / 100, (1.25, 0.95, 0.68), 3, 0.10)
    s.done()
