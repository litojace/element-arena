"""Red banded sandstone for a court: pillars worn under a hard cap, squat
rocks, and cliffs, all of the same beds. The same tones as the story's canyon
(comic-blender/red_rock.py)."""
import math

import tools  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth, to_linear

import world_noise as wn

F = np.float32
TONES = ("#bb6446", "#cc7c56", "#ad5840", "#d48f68", "#c26e4e", "#deb48e", "#b45e45", "#cf8259")
CAP, CAP_LIT, SAND = "#cf9b72", "#dfb48c", "#b09371"


class Beds:
    """The rock's layers: how proud each stands and its colour, at any height."""

    def __init__(self, seed, size, top, bottom=0.0):
        r = np.random.default_rng(seed)
        z, last, edges, proud, tones = bottom - size, -1, [], [], []
        while z < top + size:
            z += size * float(r.uniform(0.25, 1.0))
            pick = int(r.integers(0, len(TONES)))
            last = pick = (pick + 1) % len(TONES) if pick == last else pick
            edges.append(z)
            proud.append(float(r.uniform(-1, 1)) + (0.6 if pick == 5 else 0))
            tones.append(rgb(TONES[pick]))
        self.size, self.edges, self.proud, self.tones = size, np.array(edges), np.array(proud), np.array(tones, F)

    def at(self, z):
        i = np.clip(np.searchsorted(self.edges, z), 0, len(self.edges) - 2)
        t = smooth(self.edges[i] - self.size * 0.12, self.edges[i], z)
        return self.proud[i] * (1 - t) + self.proud[i + 1] * t, mix(self.tones[i], self.tones[i + 1], t)


def joints(v, seed, near, far, whole=None):
    """Rock splits upright into blocks, `near` to `far` wide along v: how far
    each stands out (-1 to 1) and how deep in the split a point lies (0 to 1).
    `whole` closes the row on itself after that length."""
    r = np.random.default_rng(seed)
    start, end = (0.0, whole) if whole else (float(v.min()) - far, float(v.max()) + far)
    wide = [r.uniform(near, far)]
    while start + sum(wide) < end:
        wide.append(r.uniform(near, far))
    cuts = start + np.concatenate([[0], np.cumsum(wide)]) * ((end - start) / sum(wide) if whole else 1)
    out = r.uniform(-1, 1, len(cuts))
    if whole:
        v = np.mod(v, whole)
        out[-1] = out[0]
    i = np.clip(np.searchsorted(cuts, v) - 1, 0, len(cuts) - 2)
    gap = np.minimum(v - cuts[i], cuts[i + 1] - v)
    return out[i].astype(F), smooth(near * 0.16, 0, gap).astype(F), smooth(near * 0.5, 0, gap).astype(F)


def cracked_at(cracks, seed):
    """Where a rock's few long cracks run down it: their angles, the front
    ones first."""
    r = np.random.default_rng(seed + 77)
    return -math.pi / 2 + np.array([0.15, -0.95, 1.05, 2.4, -2.5])[: 2 + round(3 * cracks)] + r.uniform(-0.25, 0.25, 2 + round(3 * cracks))


def zigzag(t, step, seed, k):
    """A crack's way: it runs straight, then turns, every `step` or so."""
    r = np.random.default_rng(seed * 31 + k)
    knots = np.arange(-2, 60) * step
    return np.interp(t, knots, np.cumsum(r.choice([-1, 1], 62) * r.uniform(0.2, 0.9, 62)) % 1.7 - 0.85)


def fissures(cracks, a, up, big, seed):
    """How deep in a crack each point of a rock's side lies (0 to 1)."""
    out = np.zeros_like(up)
    for k, at in enumerate(cracked_at(cracks, seed)):
        off = (a - at + math.pi) % math.tau - math.pi - zigzag(up, big * 0.20, seed, k) * 0.20
        wide = 0.030 + 0.045 * smooth(0, big * 1.2, up)
        out = np.maximum(out, smooth(wide, wide * 0.35, np.abs(off)))
    return out


def split_top(cracks, x, y, big, seed):
    """The same cracks, met on its top: each runs in from the rim."""
    out = np.zeros_like(x)
    for k, at in enumerate(cracked_at(cracks, seed)):
        along, off = x * math.cos(at) + y * math.sin(at), -x * math.sin(at) + y * math.cos(at)
        off = off - zigzag(big - along, big * 0.22, seed, k + 9) * 0.13 * big * smooth(big, big * 0.6, along)
        wide = big * 0.034 * smooth(-0.15 * big, big * 0.5, along)
        out = np.maximum(out, smooth(wide + 1e-4, wide * 0.4, np.abs(off)) * (along > -0.1 * big))
    return out


def stone_skin(name="court-rock"):
    """The rock's skin: its corners' own colours, grit, wear, shade where
    things meet."""
    if name in kit.MATERIALS:
        return kit.MATERIALS[name]
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    grit = n.add("TexNoise", {"Vector": at, "Scale": 34, "Detail": 6}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grit, 0.3, 0.7, 0.88, 1.12)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.16}, samples=6).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear("#43202c"), n.ramp(ao, 0.80, 0.20, 0, 0.62)))
    n.set("Normal", n.add("Bump", {"Height": grit, "Strength": 0.45, "Distance": 0.02}).outputs[0])
    n.set("Roughness", 0.92)
    n.set("Specular IOR Level", 0.12)
    kit.MATERIALS[name] = m
    return m


def round_sheet(name, points, colour, material=None, index=THING):
    """A skin of rows that each close on themselves (row, round, 3)."""
    rows, n = points.shape[:2]
    i = np.arange(rows * n).reshape(rows, n)
    j = np.roll(i, -1, 1)
    faces = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
    tint = to_linear(np.clip(colour, 0, 1)).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(name, points.astype(F).reshape(-1, 3), faces, material or stone_skin(), tint), (0, 0, 0), index=index)


def turned(name, at, profile, beds, seed, *, squash=0.8, fine=0.007, rough=0.05, gullies=0.5, boxy=0.0, lean=(0, 0), top=CAP, sandy=0.0, cracks=0):
    """A rock turned from a `profile` of (radius, height), then worn: beds
    standing proud, gullies down its sides, a flat top. `boxy` squares it off,
    `sandy` how high sand lies on its foot, `cracks` how deep it is cracked."""
    radii, heights = np.array(profile, F).T
    big = float(radii.max())
    n = max(120, int(math.tau * big / fine))
    z = np.arange(heights[0], heights[-1], fine)
    base = np.interp(z, heights, radii)
    t = np.linspace(0, math.tau, n, endpoint=False)
    c, s = np.cos(t), np.sin(t)
    # a circle, or a square with its corners worn off
    square = (np.abs(c) ** (2 + 6 * boxy) + np.abs(s) ** (2 + 6 * boxy)) ** (-1 / (2 + 6 * boxy))
    a, h = np.meshgrid(t, z)
    # noise read round a circle, so that it closes on itself
    ring = lambda size, tall, k, o=4: wn.at((np.cos(a) * big + seed * 3.1).astype(F), (np.sin(a) * big + h * size / tall + k * 7.7).astype(F), size, seed + k, o)
    lump, small, grit = ring(big * 1.1, big * 1.3, 1), ring(big * 0.34, big * 0.40, 2), ring(0.06, 0.05, 3)
    proud, colour = beds.at(h + (ring(big * 1.6, big * 1.6, 4) - 0.5) * beds.size * 0.6)
    out, split, near = joints(a * big + (ring(big * 0.8, big * 0.8, 5) - 0.5) * big * 0.7, seed, big * 0.75, big * 1.6, math.tau * big)
    crack = fissures(cracks, a, h - z[0], big, seed) if cracks else np.zeros_like(h)
    r = base[:, None] * (1 + (lump - 0.5) * 0.30 * (0.4 + rough * 8) + (small - 0.5) * 0.10 + out * 0.045 * gullies)
    r = r + beds.size * proud * 0.24 - big * gullies * (0.09 * split + 0.05 * near) + (grit - 0.5) * 0.018 - crack * 0.11 * big
    r = np.maximum(r, 0.01)
    px = at[0] + r * c * square + lean[0] * h
    py = at[1] + r * s * square * squash + lean[1] * h
    colour = colour * (0.90 + 0.22 * grit[..., None]) * (1 - 0.42 * gullies * split[..., None])
    colour = mix(colour, rgb("#3c1a18"), crack * 0.85)
    if sandy:
        lies = smooth(sandy, 0, h - z[0] + (lump - 0.5) * sandy * 1.2)
        colour = mix(colour, rgb(SAND), lies * 0.9)
    # its top: drawn in to the middle, gently domed and chipped, in its own stone
    mx, my, zt = px[-1].mean(), py[-1].mean(), float(heights[-1])
    q = np.concatenate([np.linspace(0.985, 0.03, max(14, int(big / fine / 1.5))), [0.005]]).astype(F)[:, None]
    tx, ty = mx + (px[-1] - mx) * q, my + (py[-1] - my) * q
    worn = lambda size, k, o=4: wn.at(tx.astype(F), (ty / squash).astype(F), size, seed + k, o)
    slab, chip, dust = worn(big * 0.7, 11), worn(big * 0.22, 12), worn(0.05, 13)
    tz = at[2] + zt + 0.026 * (1 - q ** 2) * (big / 0.3) + ((slab - 0.5) * 0.10 + (chip - 0.5) * 0.045) * big * (1 - q ** 6)
    crown = mix(rgb(top), rgb(CAP_LIT), smooth(0.38, 0.66, slab)) * (0.86 + 0.16 * chip + 0.14 * dust)[..., None]
    if cracks:
        open_ = split_top(cracks, tx - mx, (ty - my) / squash, big, seed)
        crown, tz = mix(crown, rgb("#3c1a18"), open_ * 0.85), tz - open_ * 0.05 * big
    points = np.concatenate([np.stack([px, py, at[2] + h], -1), np.stack([tx, ty, tz], -1)])
    return round_sheet(name, points, np.concatenate([colour, crown]))


def rubble(name, spots, seed, tone="#a5684c", light="#c4926c", index=THING):
    """Broken stones lying at `spots` (x, y, z, size)."""
    s = kit.Shape(name, seed)
    r = s.rnd
    skins = [kit.hue(c, second=light, mottle=0.2, bump=0.5, worn=0.35, vary=0.04) for c in (tone, "#96573f", "#b07a5a")]
    for x, y, z, q in spots:
        s.use(skins[r.randrange(3)]).move((x, y, z + q * 0.32), (r.uniform(-0.4, 0.4), r.uniform(-0.4, 0.4), r.uniform(0, 6.3)))
        s.ball((0, 0, 0), q, (r.uniform(1.0, 1.35), r.uniform(0.8, 1.05), r.uniform(0.6, 0.8)), 3 if q > 0.03 else 2, 0.55)
    s.move()
    return kit.stand(s.mesh(), (0, 0, 0), index=index)
