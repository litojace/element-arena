"""The bark of an old root: cords that wind slowly along it, fissures between
them, pale worn crests, moss on what faces up. Its form and its colours come
from one grain, so a dark line always lies in a furrow."""
import trailkit  # noqa: F401
import kit
import numpy as np
from noise import mix, rgb, smooth, to_linear

import world_noise as wn

F = np.float32
LIT, MID, DARK, MOSS = rgb("#dec9a8"), rgb("#b39a7d"), rgb("#5a463e"), rgb("#7c9058")
TONES = (1.0, 0.92, 1.07)   # no two roots quite alike
FINE, ALONG = 0.0045, 1.6   # how far apart its points lie round it; along it, times that


def skin():
    """Wood that wears the colours of its corners, darker where things meet."""
    if "root-skin" in kit.MATERIALS:
        return kit.MATERIALS["root-skin"]
    m = kit.D.materials.new("root-skin")
    n = kit.Nodes(m)
    tint = n.add("Attribute", attribute_name="tint").outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.22}, samples=6).outputs["AO"]
    n.set("Base Color", n.blend(tint, kit.linear("#35232a"), n.ramp(ao, 0.78, 0.18, 0, 0.66)))
    n.set("Roughness", 0.92)
    n.set("Specular IOR Level", 0.12)
    kit.MATERIALS["root-skin"] = m
    return m


def furrows(value, wide):
    """Lines where the noise crosses its middle: 0 in them, 1 on the crests."""
    return smooth(0.0, wide, np.abs(value * 2 - 1))


def ways(path, back):
    """Across and out of a path at each of its points: `back` is the side its
    seam lies on, away from us."""
    way = np.gradient(path, axis=0)
    way /= np.maximum(np.linalg.norm(way, axis=1), 1e-6)[:, None]
    out = np.asarray(back, float)[None] - (way @ np.asarray(back, float))[:, None] * way
    out /= np.maximum(np.linalg.norm(out, axis=1), 1e-6)[:, None]
    return np.cross(way, out), out


def finer(path, thick, fine):
    """The same line with points close enough for the grain to show."""
    long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    at = np.linspace(0, long[-1], max(6, int(long[-1] / (fine * ALONG))))
    return np.stack([np.interp(at, long, path[:, i]) for i in range(3)], -1), np.interp(at, long, thick), at


def limb(path, thick, seed, *, back=(0, 0.8, -0.6), tone=0, mossy=0.5, swell=None, fine=FINE):
    """One round length of it as points, faces and colours. `swell(z, angle)`:
    how much wider it is there than `thick`. `fine`: less for one close to us,
    or its slanting fissures go in steps."""
    path, thick, long = finer(np.asarray(path, float), np.asarray(thick, float), fine)
    side, out = ways(path, back)
    wide = float(thick.max())
    a = np.linspace(0, 2 * np.pi, int(np.clip(2 * np.pi * wide / fine, 14, 560 * FINE / fine)) + 1)
    cord = float(np.clip(wide * 0.62, 0.035, 0.17))
    s, u = np.meshgrid(a * wide, long)
    s = s + u * 0.22 * (-1) ** seed
    dx, dy = (seed * 7.31) % 19, (seed * 3.17) % 23  # each root its own part of the grain
    n = lambda across, along, k, octaves=3: wn.at(s / across + dx, u / along + dy, 1.0, k, octaves)
    cords = furrows(n(cord, cord * 9, 501), 0.34)
    cracks = furrows(n(cord * 0.42, cord * 5.5, 502, 2), 0.26)
    lump = n(wide * 2.2, wide * 3.0, 503) - 0.5
    r = thick[:, None] * (0.90 + 0.15 * cords + 0.045 * cracks + 0.22 * lump)
    ring = side[:, None] * np.cos(a + np.pi / 2)[None, :, None] + out[:, None] * np.sin(a + np.pi / 2)[None, :, None]
    if swell:
        r = r * swell(path[:, 2], np.arctan2(ring[..., 1], ring[..., 0]))
    co = path[:, None] + ring * r[..., None]
    streak = n(cord * 0.55, cord * 11, 504)
    col = mix(MID, LIT, smooth(0.36, 0.70, streak * 0.75 + cords * 0.25))
    col = mix(col, DARK, (1 - cords) * 0.80)
    col = mix(col, DARK, (1 - cracks) * 0.46)
    # it settles on what faces up, in a loose edge, a little in the furrows elsewhere
    grown = n(0.34, 0.5, 505) + 0.34 * ring[..., 2] + 0.16 * (n(0.05, 0.07, 506) - 0.5) + 0.30 * mossy
    col = mix(col, MOSS * (0.74 + 0.5 * n(0.03, 0.04, 507)[..., None]), smooth(0.90, 1.02, grown) * 0.80)
    return co.reshape(-1, 3), faces(len(path), len(a)), np.clip(col * TONES[tone % 3], 0, 1).reshape(-1, 3)


def faces(rows, cols):
    k = np.arange(rows - 1)[:, None] * cols + np.arange(cols - 1)[None]
    return np.stack([k, k + 1, k + cols + 1, k + cols], -1).reshape(-1, 4)


def joined(name, limbs):
    """Several lengths as one thing: no line is drawn between them."""
    at, co, fa, col = 0, [], [], []
    for c, f, tint in limbs:
        co.append(c)
        fa.append(f + at)
        col.append(tint)
        at += len(c)
    return kit.raw_mesh(name, np.concatenate(co).astype(F), np.concatenate(fa), skin(), to_linear(np.concatenate(col)).astype(F))
