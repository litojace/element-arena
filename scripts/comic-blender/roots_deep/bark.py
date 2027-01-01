"""A root as a thing: its round length, its skin. Its form and its colours come
from one grain (grain.py), so a dark line always lies in a furrow."""
import trailkit  # noqa: F401
import kit
import numpy as np
from noise import mix, rgb, to_linear

from .grain import TONES, grain

F = np.float32
SOILED = rgb("#4b3830")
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


def limb(path, thick, seed, *, back=(0, 0.8, -0.6), tone=0, mossy=0.5, swell=None, fine=FINE, plate=0.66):
    """One round length of it as points, faces and colours. `swell(z, angle)`:
    how much wider it is there than `thick`, and how soiled. `fine`: less for one close to us,
    or its slanting fissures go in steps."""
    path, thick, long = finer(np.asarray(path, float), np.asarray(thick, float), fine)
    side, out = ways(path, back)
    wide = float(thick.max())
    a = np.linspace(0, 2 * np.pi, int(np.clip(2 * np.pi * wide / fine, 14, 560 * FINE / fine)) + 1)
    s, u = np.meshgrid(a * wide, long)
    s = s + u * 0.22 * (-1) ** seed
    ring = side[:, None] * np.cos(a + np.pi / 2)[None, :, None] + out[:, None] * np.sin(a + np.pi / 2)[None, :, None]
    bark = grain(s, u, wide, seed, fine, ring[..., 2], mossy, plate)
    r, colour = thick[:, None] * bark.out, bark.colour
    if swell:
        wider, soiled = swell(path[:, 2], np.arctan2(ring[..., 1], ring[..., 0]))
        r, colour = r * wider, mix(colour, SOILED, soiled)
    co = path[:, None] + ring * r[..., None]
    return co.reshape(-1, 3), faces(len(path), len(a)), np.clip(colour * TONES[tone % 3], 0, 1).reshape(-1, 3)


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
