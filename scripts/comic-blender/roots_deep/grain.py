"""The grain of an old root: plates of bark with fissures round them that fork,
join and stop, short cracks along them, fibres, and a few knots the grain bends
round. Places are metres round the root (s) and along it (u)."""
from dataclasses import dataclass

import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

LIT, MID, DARK, MOSS = rgb("#dec9a8"), rgb("#b39a7d"), rgb("#5a463e"), rgb("#7c9058")
TONES = (1.0, 0.92, 1.07)   # no two roots quite alike
KNOTTY = 0.10               # thinner ones (half their thickness) have no knots


@dataclass(frozen=True)
class Grain:
    out: np.ndarray     # how far out it stands there, 1 on the whole
    colour: np.ndarray


def furrows(value, s, u, wide):
    """Lines where the noise crosses its middle: 0 in them, 1 between them.
    They are as `wide` (metres, for each place) as told, or a smear would lie
    where the noise is flat, and run out where they would turn across the
    grain: bark splits along it."""
    across = np.abs(np.gradient(value, axis=1) / np.maximum(np.gradient(s, axis=1), 1e-6))
    along = np.abs(np.gradient(value, axis=0) / np.maximum(np.gradient(u, axis=0), 1e-6))
    far, flat = np.hypot(across, along), 0.30 * float(across.mean())
    line = smooth(wide, wide * 0.1, np.abs(value - 0.5) / np.maximum(far, 1e-6))
    return 1 - line * smooth(flat * 0.6, flat * 2.0, far) * smooth(1.2, 3.4, across / np.maximum(along, 1e-6))


def knots(wide, long, seed):
    """Where branches once were, on the side we see: (round, along, size)."""
    if wide < KNOTTY:
        return
    r = np.random.default_rng(seed + 77)
    at = r.uniform(0.3, 0.8)
    while at < long - 0.35:
        yield (np.pi + r.uniform(-1.0, 1.0)) * wide, at, wide * r.uniform(0.17, 0.30)
        at += r.uniform(0.7, 1.5)


def round_knots(s, u, wide, seed):
    """The same places with the grain bent round each knot; how far each knot
    swells out, and how deep in its eye a place lies."""
    bulge, eye, ring = np.zeros_like(s), np.zeros_like(s), np.ones_like(s)
    bent = s.copy()
    for s0, u0, size in knots(wide, float(u.max()), seed):
        q = np.hypot((s - s0) / size, (u - u0) / (1.45 * size))
        near = np.exp(-(q ** 2) / 1.7)
        bent -= (s - s0) * 0.72 * near
        bulge = np.maximum(bulge, near * size / wide)
        eye = np.maximum(eye, smooth(0.52, 0.26, q))
        ring = np.minimum(ring, smooth(0.0, 0.16, np.abs(q - 0.86)))
    return bent, bulge, eye, ring


def grain(s, u, wide, seed, fine, upward, mossy, plate):
    """`wide`: half its thickness; `fine`: how close its points lie, or fibres
    thinner than that would flicker; `upward`: -1 to 1, where moss settles; `plate`: how wide a
    plate of bark is, in halves of its thickness."""
    cord = float(np.clip(wide * plate, 0.036, 0.14))
    dx, dy = (seed * 7.31) % 19, (seed * 3.17) % 23         # each root its own part of the grain
    n = lambda across, along, k, octaves=3: wn.at(s / across + dx, u / along + dy, 1.0, k, octaves)
    flat = s
    s, bulge, eye, ring = round_knots(s, u, wide, seed)
    s = s + cord * 1.5 * (n(cord * 3.0, cord * 5.0, 511) - 0.5)
    split, thin = n(cord, cord * 4.6, 501), 0.35 + 1.1 * n(cord * 1.4, cord * 2.2, 512)
    plates = furrows(split, flat, u, np.maximum(0.085 * cord * thin, 2.8 * fine))
    groove = furrows(split, flat, u, np.maximum(0.26 * cord * thin, 6 * fine))
    cracks = 1 - (1 - furrows(n(cord * 0.38, cord * 2.9, 502, 2), flat, u, np.maximum(0.05 * cord * thin, 2.6 * fine))) * smooth(0.48, 0.60, n(cord * 1.1, cord * 2.6, 508))
    lump, chip = n(wide * 2.2, wide * 2.4, 503) - 0.5, n(cord * 1.3, cord * 1.9, 510) - 0.5
    fibre = (n(cord * 0.13, cord * 2.4, 509, 2) - 0.5) * float(np.clip(cord * 0.13 / fine - 1, 0, 1))
    out = 0.92 + 0.080 * groove + 0.020 * plates + 0.030 * cracks + 0.20 * lump + 0.13 * chip + 0.45 * bulge - 0.16 * eye * (bulge > 0) - 0.03 * (1 - ring)
    worn = n(cord * 0.8, cord * 5, 504)
    col = mix(MID, LIT, smooth(0.34, 0.72, worn * 0.62 + plates * 0.22 + 0.16 + chip * 0.5))
    col = mix(col, DARK, (1 - groove) * 0.34)
    col = mix(col, DARK, (1 - plates) * 0.55)
    col = mix(col, DARK, np.maximum((1 - cracks) * 0.48, np.maximum(eye * 0.80, (1 - ring) * 0.50)))
    col = col * (1 + 0.42 * fibre[..., None])
    # it settles on what faces up, in a loose edge, a little in the furrows elsewhere
    grown = n(0.34, 0.5, 505) + 0.34 * upward + 0.16 * (n(0.05, 0.07, 506) - 0.5) + 0.30 * mossy
    return Grain(out, mix(col, MOSS * (0.74 + 0.5 * n(0.03, 0.04, 507)[..., None]), smooth(0.90, 1.02, grown) * 0.80))
