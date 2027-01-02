"""The red canyon's rock: blocks of banded sandstone, hard beds standing proud
of soft ones, gullies down their sides, a skirt of fallen sand. Beds lie level
through every block of one `Beds`, as they do in a real canyon."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import land_sheet
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from peaks import palette as P

import world_noise as wn

F = np.float32
TONES = ("#b9502f", "#cf6a3c", "#a8452c", "#d9824c", "#c25a34", "#e8b07c", "#b04a30", "#d4753f")


class Beds:
    """The layers, `size` the thickest one's height: how proud each stands and
    its color, read at any height."""

    def __init__(self, seed, size, top):
        r = np.random.default_rng(seed)
        z, last, self.edges, self.proud, tones = -size, -1, [], [], []
        while z < top + size:
            z += size * float(r.uniform(0.25, 1.0))
            pick = int(r.integers(0, len(TONES)))
            last = pick = (pick + 1) % len(TONES) if pick == last else pick
            self.edges.append(z)
            self.proud.append(float(r.uniform(-1, 1)) + (0.5 if pick == 5 else 0))
            tones.append(rgb(TONES[pick]))
        self.size, self.tones = size, np.array(tones, F)
        self.edges, self.proud = np.array(self.edges), np.array(self.proud)

    def at(self, z):
        i = np.clip(np.searchsorted(self.edges, z), 0, len(self.edges) - 2)
        soft = self.size * 0.10
        t = smooth(self.edges[i] - soft, self.edges[i], z)
        return self.proud[i] * (1 - t) + self.proud[i + 1] * t, mix(self.tones[i], self.tones[i + 1], t)


@dataclass(frozen=True)
class Block:
    """`x0`..`x1` across, its front `front` away, `deep` back, `top` high."""
    x0: float
    x1: float
    front: float
    deep: float
    top: float
    seed: int
    # Seen near: its points lie evenly round it. (Else they are few in the
    # middle of a side, whose cracks and edge smear: not seen from afar.)
    near: bool = False


def evenly(x, y, *more):
    """As many points round a closed line, as far from each other."""
    close = lambda v: np.append(v, v[0])
    along = np.concatenate([[0], np.cumsum(np.hypot(np.diff(close(x)), np.diff(close(y))))])
    at = np.linspace(0, along[-1], len(x), endpoint=False)
    return [np.interp(at, along, close(v)) for v in (x, y, *more)]


def outline(b, n):
    """Points round a block with its corners worn off, and which way is out."""
    t = np.linspace(0, math.tau, n, endpoint=False)
    c, s = np.cos(t), np.sin(t)
    round_ = lambda v: np.sign(v) * np.abs(v) ** 0.36
    half, deep = (b.x1 - b.x0) / 2, b.deep / 2
    x, y = half * round_(c), deep * round_(s)
    nx, ny = c / half, s / deep
    if b.near:
        x, y, nx, ny = evenly(x, y, nx, ny)
    size = np.hypot(nx, ny)
    return (b.x0 + b.x1) / 2 + x, b.front + deep + y, nx / size, ny / size


def block(b, beds, fine):
    """One block; `fine`: how far its points lie apart."""
    k = beds.size
    n = max(160, int(2 * (b.x1 - b.x0 + b.deep) / fine))
    x, y, nx, ny = outline(b, n)
    along = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))])
    rows = max(24, int(b.top / fine))
    z = np.linspace(-0.02 * b.top, b.top, rows)
    a, h = np.meshgrid(along + b.seed * 31.7, z)
    at = lambda wide, tall, s, o=4: wn.at((a / wide).astype(F), (h / tall).astype(F), 1.0, b.seed + s, o)
    big, gully, rough = at(k * 5, k * 9, 1), at(k * 1.6, k * 14, 2), at(k * 0.55, k * 0.4, 3)
    proud, colour = beds.at(h + (at(k * 6, k * 30, 4) - 0.5) * k * 0.7)
    cut = smooth(0.10, 0.0, np.abs(gully - 0.5))
    up = np.clip(h / b.top, 0, 1)
    skirt = np.clip(1 - h / (k * 2.0), 0, 1) ** 2
    worn = smooth(0.97, 1.0, up) * k * 0.25
    uneven = (big - 0.5) * 1.5 + proud * 0.20 - cut * 0.45 + (rough - 0.5) * 0.22
    if b.near:
        # Its rim is worn round: seen along its top, each crack in the two
        # ends was a long splinter.
        uneven = uneven * (1 - 0.85 * smooth(0.82, 0.98, up))
    out = k * (uneven + skirt * 1.1 - up * 0.55) - worn
    px, py = x + out * nx, y + out * ny
    colour = colour * (0.86 + 0.30 * rough[..., None]) * (1 - 0.30 * cut[..., None])
    colour = mix(colour, rgb(P.SAND), smooth(0.35, 0.95, skirt + (rough - 0.5) * 0.5))
    # its flat top, drawn in to the middle: seen near, flat and closed
    dome, chips, middle = (0, 0, 0) if b.near else (k * 0.05, k * 0.12, 0.01)
    mx, my = px[-1].mean(), py[-1].mean()
    tops = [(mx + (px[-1] - mx) * q, my + (py[-1] - my) * q, b.top + dome * (1 - q) + (rough[-1] - 0.5) * chips * (q > 0.9)) for q in (0.97, 0.90, 0.45, middle)]
    points = np.concatenate([np.stack([px, py, h], -1)] + [np.stack(t, -1)[None] for t in tops])
    colour = np.concatenate([colour, np.repeat(rgb("#dc9a62")[None, None] * np.ones((1, n, 1)), len(tops), 0)])
    land_sheet.stand(f"red-rock-{b.seed}", points[..., 0], points[..., 1], points[..., 2], colour, THING, around=True)


def sand(near, far, wide=0.68, seed=911):
    """The canyon's floor: wind ripples, drifts, paler where it blew together."""
    y = np.geomspace(near, far, 900)
    u = np.linspace(-1, 1, 1500)
    x, y = (u[None] * y[:, None] * wide).astype(F), (y[:, None] * np.ones_like(u)[None]).astype(F)
    n = lambda size, s, o=4: wn.at(x, y, size, seed + s, o)
    warp, drift, grain = n(1.6, 1), n(3.2, 2), n(0.10, 3)
    wave = 0.5 + 0.5 * np.sin((y + 0.18 * x) * 30 + (warp - 0.5) * 16)
    fade = smooth(26.0, 9.0, y)
    z = (drift - 0.5) * 0.10 * smooth(4, 9, y) + 0.013 * wave ** 1.6 * fade * smooth(0.30, 0.55, warp) + (grain - 0.5) * 0.004
    colour = mix(rgb(P.SAND), rgb(P.SAND_LIT), smooth(0.42, 0.66, drift))
    colour = colour * (0.90 + 0.10 * wave * fade + (grain - 0.5) * 0.14)[..., None]
    colour = mix(colour, rgb(P.SAND_DARK), smooth(0.42, 0.24, warp) * 0.5)
    land_sheet.stand("canyon-sand", x, y, z, colour)
