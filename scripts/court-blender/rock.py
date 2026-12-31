"""Banded rock that a court is walled and dotted with: blocks of any outline,
cut into beds that lie level through all of one `Beds`, cracked down their
sides, dusted with sand at the foot and on top; cliffs of such blocks along a
line; and arches. Outlines are in the game's px, heights in drawn px."""
import math
from dataclasses import dataclass, field

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth, to_linear
from scipy import ndimage as nd

import world_noise as wn
from game_view import UP, place

F = np.float32


@dataclass(frozen=True)
class Stone:
    """A court's rock: its beds' colors, its bare top's, and the dust's."""
    tones: tuple
    top: str
    dust: str
    crack: str
    lit: str = "#f2cfa2"   # its top edge, where the sun falls on it
    bed: float = 0.20      # the thickest bed, in units
    seed: int = 1
    bands: tuple = ()      # hard beds that run through every block: (foot, top, in drawn px, color)


class Beds:
    """The layers, read at any height: how proud each stands (-1 to 1) and its color."""

    def __init__(self, stone, low=-4.0, high=6.0):
        r = np.random.default_rng(stone.seed)
        z, last, edges, proud, tones = low, -1, [], [], []
        while z < high:
            z += stone.bed * float(r.uniform(0.30, 1.0))
            pick = int(r.integers(0, len(stone.tones)))
            last = pick = (pick + 1) % len(stone.tones) if pick == last else pick
            edges.append(z)
            proud.append(float(r.uniform(-1, 1)))
            tones.append(rgb(stone.tones[pick]))
        self.soft = stone.bed * 0.10
        self.edges, self.proud, self.tones = np.array(edges), np.array(proud), np.array(tones, F)
        self.bands = [(lo / UP, hi / UP, rgb(tone)) for lo, hi, tone in stone.bands]

    def at(self, z):
        i = np.clip(np.searchsorted(self.edges, z), 0, len(self.edges) - 2)
        t = smooth(self.edges[i] - self.soft, self.edges[i], z)
        proud, colour = self.proud[i] * (1 - t) + self.proud[i + 1] * t, mix(self.tones[i], self.tones[i + 1], t)
        crisp = 0.9 / UP
        for lo, hi, tone in self.bands:
            inside = smooth(lo - crisp, lo, z) * smooth(hi + crisp, hi, z)
            proud, colour = proud * (1 - inside) + 1.6 * inside, mix(colour, tone, inside)
            # It overhangs what the wind has eaten away under it.
            colour = colour * (1 - 0.34 * smooth(lo - 4 / UP, lo - crisp, z) * (z < lo - crisp * 0.5))[..., None]
        return proud, colour


@dataclass(frozen=True)
class Cut:
    """How a block is worked. `profile`: (how far up, how far it draws in, in
    units) from foot to top; the rest: how strongly each mark shows."""
    profile: tuple = ((0.0, 0.0), (1.0, 0.10))
    lumps: float = 0.16    # broad swellings of its side
    beds: float = 0.045    # how far hard beds stand proud
    cracks: float = 0.10   # how deep the cracks run in
    apart: float = 0.55    # units from crack to crack
    chips: float = 0.03
    skirt: float = 0.0     # sand banked against its foot
    dust: float = 0.10     # how far up the dust has blown (units)
    round: float = 0.05    # how much of its top edge is worn off (units)
    fine: float = 0.022    # how far its points lie apart
    lip: float = 0.0       # how brightly the edge of its top catches the sun
    broken: float = 0.0    # how deep pieces have broken out of its top edge (units)
    facets: float = 0.0    # units from break to break where its side is split, not worn: straight between
    slope: float = 0.0     # how far its top leans (units)
    sway: float = 0.7      # how far its beds wander from level (of a bed's thickness)
    split: float = 0.0     # how strongly cracks and drifted sand mark its top


def closed(points, fine):
    """A closed outline in px as evenly spaced points in units, with which way
    is out of it and how far along it each lies."""
    p = np.array([place(x, y)[:2] for x, y in points], float)
    q = np.vstack([p, p[:1]])
    long = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))])
    n = max(48, int(long[-1] / fine))
    s = np.linspace(0, long[-1], n, endpoint=False)
    xy = np.stack([np.interp(s, long, q[:, i]) for i in (0, 1)], -1)
    way = np.roll(xy, -1, 0) - np.roll(xy, 1, 0)
    area = (xy[:, 0] * np.roll(xy[:, 1], -1) - np.roll(xy[:, 0], -1) * xy[:, 1]).sum()
    out = np.stack([way[:, 1], -way[:, 0]], -1) * (1 if area > 0 else -1)
    # A corner turns over a stretch as long as its marks are deep: turning on
    # a few points, they would cross and fold.
    width = max(3, int(min(0.40, 0.09 * long[-1]) / fine)) | 1
    ring = np.vstack([out[-width:], out, out[:width]])
    out = np.stack([np.convolve(ring[:, i], np.ones(width) / width, "same")[width:-width] for i in (0, 1)], -1)
    return xy, out / np.maximum(np.hypot(*out.T), 1e-6)[:, None], s


def rounded(x0, y0, x1, y1, power=0.42, points=72, uneven=0.0, seed=1):
    """A block's plain outline: a rectangle of ground with worn corners.
    `uneven`: how far (of its half) its sides run in here and there."""
    t = np.linspace(0, math.tau, points, endpoint=False)
    curve = lambda v: np.sign(v) * np.abs(v) ** power
    r = np.random.default_rng(seed)
    in_ = sum(np.sin(t * k + r.uniform(0, math.tau)) / k for k in (2, 3, 5))
    reach = 1 - uneven * (in_ - in_.min()) / max(np.ptp(in_), 1e-6)
    return list(zip((x0 + x1) / 2 + (x1 - x0) / 2 * curve(np.cos(t)) * reach, (y0 + y1) / 2 + (y1 - y0) / 2 * curve(np.sin(t)) * reach))


def chipped(x0, y0, x1, y1, corners=9, seed=1):
    """An outline broken along straight lines, that still reaches all four
    sides of its rectangle."""
    r = np.random.default_rng(seed)
    t = (np.arange(corners) + r.uniform(-0.30, 0.30, corners)) / corners * math.tau
    curve = lambda v: np.sign(v) * np.abs(v) ** 0.55
    p = np.stack([curve(np.cos(t)), curve(np.sin(t))], -1) * r.uniform(0.86, 1.0, corners)[:, None]
    p = (p - p.min(0)) / np.ptp(p, axis=0)
    return list(zip(x0 + (x1 - x0) * p[:, 0], y0 + (y1 - y0) * p[:, 1]))


def turning(out, s):
    """How tightly an outline bends at each point (radians to a unit)."""
    ahead, behind = np.roll(out, -1, 0), np.roll(out, 1, 0)
    return np.hypot(*(ahead - behind).T) / (2 * (s[1] - s[0]))


def split_sides(a, wide, seed):
    """Sides that broke along flat faces: straight from break to break, with
    a step at each. -1 to 1, along `a`."""
    r = np.random.default_rng(seed)
    at, last, xs, vs = float(a.min()) - wide, float(a.max()) + wide, [], []
    while at < last:
        long, v = wide * float(r.uniform(0.45, 1.5)), float(r.uniform(-1, 1))
        xs += [at + 0.012, at + long - 0.012]
        vs += [v, float(np.clip(v + r.uniform(-0.5, 0.5), -1, 1))]
        at += long
    return np.interp(a, xs, vs)


_material = []


def material():
    """Rock wears the colors of its corners, with a painter's few marks on it."""
    if _material and _material[0].name in kit.D.materials:
        return _material[0]
    _material.clear()
    m = kit.D.materials.new("court-rock")
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    grit = n.add("TexNoise", {"Vector": at, "Scale": 9, "Detail": 5}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grit, 0.3, 0.7, 0.93, 1.07)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.32}, samples=6).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear("#4a2230"), n.ramp(ao, 0.80, 0.22, 0, 0.62)))
    n.set("Normal", n.add("Bump", {"Height": grit, "Strength": 0.22, "Distance": 0.04}).outputs[0])
    n.set("Roughness", 0.92)
    n.set("Specular IOR Level", 0.14)
    _material.append(m)
    return m


def sheet(name, x, y, z, colour, index=THING, around=False):
    """A skin through rows of points, each with its own color."""
    i = np.arange(x.size).reshape(x.shape)
    j = np.roll(i, -1, 1)
    if not around:
        i, j = i[:, :-1], j[:, :-1]
    faces = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
    points = np.stack([x, y, z], -1).astype(F).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(name, points, faces, material(), to_linear(np.clip(colour, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=index)


def topped(x, y, bump, stone, cut, seed):
    """What lies on a block's top at a row of points: bare rock, sand the wind
    left in its hollows, cracks. Its color, and how much higher it lies."""
    colour = mix(rgb(stone.top), rgb(stone.dust), smooth(0.45, 0.62, bump))
    if not cut.split:
        return colour, 0.0
    on = lambda wide, k, o=3: wn.at((x / wide).astype(F) + seed * 3.1, (y / wide).astype(F), 1.0, stone.seed * 100 + k, o)
    drift = on(0.75, 31)
    sand = smooth(0.49, 0.56, drift)
    colour = colour * (0.90 + 0.20 * on(0.22, 32))[..., None]
    colour = mix(colour, rgb(stone.dust) * 1.06, sand * 0.85)
    # The drift's near edge lies in its own small shade.
    colour = colour * (1 - 0.13 * cut.split * smooth(0.455, 0.485, drift) * smooth(0.515, 0.49, drift))[..., None]
    gap = np.abs(on(0.95, 33, 2) - 0.5)
    crack = smooth(0.007, 0.002, gap) * smooth(0.46, 0.54, on(0.8, 34, 2)) * (1 - sand)
    return mix(colour, rgb(stone.crack), 0.42 * cut.split * crack), sand * 0.03 - crack * 0.02


def block(name, outline, top, stone, beds, cut=Cut(), foot=0.0, seed=1):
    """One block of rock standing on `outline`, from `foot` to `top` (drawn px)."""
    xy, out, s = closed(outline, cut.fine)
    lo, hi = foot / UP, top / UP
    tall = hi - lo
    rows = max(16, int(tall / cut.fine))
    a, up = np.meshgrid(s + seed * 31.7, np.linspace(0, 1, rows))
    # Its top leans some way of its own.
    lean = np.random.default_rng(seed + 900).uniform(-1, 1, 2) * cut.slope
    middle, span = (xy.max(0) + xy.min(0)) / 2, np.maximum(np.ptp(xy, axis=0), 1e-6)
    level = lambda points: top / UP + ((points - middle) / span) @ lean
    hi = level(xy)[None]
    z = lo + up * (hi - lo)
    at = lambda wide, high, k, o=4: wn.at((a / wide).astype(F), (z / high).astype(F), 1.0, stone.seed * 100 + k, o)
    lump, sway, chip = at(1.5, 2.6, 1), at(1.8, 9.0, 4), at(0.13, 0.10, 3, 3)
    if cut.facets:
        lump = 0.5 + 0.5 * split_sides(a + (at(1.8, 0.5, 6, 2) - 0.5) * 0.16, cut.facets, seed)
    proud, colour = beds.at(z + (sway - 0.5) * stone.bed * cut.sway)
    line = np.abs(at(cut.apart, 4.0, 2, 2) - 0.5)
    crack = smooth(0.055, 0.0, line) * smooth(0.36, 0.56, at(cut.apart * 1.6, 0.8, 5, 3))
    inset = np.interp(up, *zip(*cut.profile))
    worn = np.maximum(0, cut.round - (hi - z)) ** 2 / max(cut.round, 1e-3)
    bank = cut.skirt * np.clip(1 - (z - lo) / max(cut.skirt * 1.4, 1e-3), 0, 1) ** 2
    d = (lump - 0.5) * 2 * cut.lumps + proud * cut.beds - crack * cut.cracks + (chip - 0.5) * 2 * cut.chips - worn + bank
    # Where the outline bends, a mark deeper than the bend is wide would fold over.
    d = d / (1 + 2.2 * np.abs(d) * turning(out, s)[None])
    if cut.broken:
        # Square bites out of the rim: a piece is gone or it isn't. Only on
        # the side toward us: at a block's ends they would leave loose slabs.
        gone = wn.at(((s + seed * 31.7) / 0.42).astype(F)[None], np.zeros((1, len(s)), F), 1.0, stone.seed * 100 + 13, 2)[0]
        gone = cut.broken * (smooth(0.50, 0.54, gone) * 0.55 + smooth(0.60, 0.64, gone) * 0.45) * smooth(-0.1, 0.6, -out[:, 1])
        z = z - gone * smooth(hi - 2.6 * cut.broken, hi, z)
    # It narrows toward its middle as a whole: point by point, its corners
    # would fold. However narrow it is, it never closes.
    drawn_in = lambda half: 1 - 0.5 * np.tanh(2 * inset / half)
    (cx, cy), (hx, hy) = (xy.max(0) + xy.min(0)) / 2, np.ptp(xy, axis=0) / 2
    px = cx + (xy[:, 0] - cx) * drawn_in(hx) + d * out[:, 0]
    py = cy + (xy[:, 1] - cy) * drawn_in(hy) + d * out[:, 1]
    colour = colour * (0.90 + 0.20 * chip[..., None]) * (1 - 0.42 * crack[..., None]) + rgb(stone.crack) * 0.42 * crack[..., None]
    blown = smooth(cut.dust * 1.3, cut.dust * 0.2, (z - lo) + (lump - 0.5) * cut.dust * 1.2) if cut.dust else np.zeros_like(z)
    colour = mix(colour, rgb(stone.dust), np.maximum(blown, smooth(0.2, 0.9, bank / max(cut.skirt, 1e-3))) * 0.85)
    # A hair of dark down the middle of each crack, as a pen would draw it.
    colour = mix(colour, rgb(stone.crack), 0.75 * smooth(0.014, 0.004, line) * smooth(0.40, 0.56, at(cut.apart * 1.6, 0.8, 5, 3)))
    if cut.lip:
        colour = mix(colour, rgb(stone.lit), cut.lip * smooth(hi - 0.035 - 0.03 * lump, hi - 0.012, z))
    rows_x, rows_y, rows_z, rows_c = [px], [py], [z], [colour]
    # Its flat top, drawn in to the middle line of the block.
    x, y = px[-1], py[-1]
    x0, x1, y0, y1 = x.min(), x.max(), y.min(), y.max()
    half = min(x1 - x0, y1 - y0) / 2
    mx, my = np.clip(x, min(x0 + half, x1 - half), max(x0 + half, x1 - half)), np.clip(y, min(y0 + half, y1 - half), max(y0 + half, y1 - half))
    even = lambda v, q: nd.gaussian_filter1d(v, 1 + (1 - q) * 0.30 / cut.fine, mode="wrap")
    for q in np.concatenate([[0.97, 0.93], np.linspace(0.88, 0, max(6, int(half / 0.03)))]) if cut.split else (0.96, 0.88, 0.74, 0.55, 0.35, 0.15, 0.0):
        # A crack's notch runs out within a hand's breadth of the edge.
        tx, ty = even(mx + (x - mx) * q, q), even(my + (y - my) * q, q)
        bump = wn.at((tx / 0.5).astype(F)[None], (ty / 0.5).astype(F)[None], 1.0, stone.seed * 100 + 9, 3)
        rows_x.append(tx[None]), rows_y.append(ty[None])
        low = (hi[0] - z[-1]) * smooth(0.86, 0.95, q)
        colour, rise = topped(tx[None], ty[None], bump, stone, cut, seed)
        rows_z.append(level(np.stack([tx, ty], -1))[None] - low + ((bump - 0.42) * 0.07 + rise) * smooth(1.0, 0.7, q))
        rows_c.append(mix(rgb(stone.top), colour, smooth(1.0, 0.8, q)))
    return sheet(name, *(np.concatenate(v) for v in (rows_x, rows_y, rows_z, rows_c)), around=True)


@dataclass(frozen=True)
class Wall:
    """A cliff's blocks: how wide (px), how deep (px of ground, or across for
    a wall seen from its side), how much their fronts and tops step."""
    wide: tuple = (110, 260)
    deep: float = 90
    step: float = 14
    rise: float = 12
    cut: Cut = field(default_factory=Cut)
    square: float = 0.36   # how sharp its blocks' corners are: less is sharper


def cliff(name, line, top, stone, beds, wall=Wall(), foot=0.0, seed=1):
    """Blocks shoulder to shoulder along `line` (px; the rock lies on the left
    of the way it runs, the open ground on its right). `top` is a height or a
    function of how far along."""
    r = np.random.default_rng(seed)
    p = np.array(line, float)
    long = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    on = lambda s: np.array([np.interp(s, long, p[:, i]) for i in (0, 1)])
    s, k = 0.0, 0
    while s < long[-1] - wall.wide[0] * 0.4:
        w = float(r.uniform(*wall.wide))
        a, b = on(s), on(min(s + w, long[-1]))
        way = (b - a) / max(np.hypot(*(b - a)), 1e-6)
        left = np.array([way[1], -way[0]])
        out = float(r.uniform(-1, 1)) * wall.step
        middle, half = (a + b) / 2 + left * (wall.deep / 2 + out), (np.hypot(*(b - a)) / 2 + 12, wall.deep / 2)
        ring = [tuple(middle + way * u * half[0] + left * v * half[1]) for u, v in rounded(-1, -1, 1, 1, wall.square)]
        high = (top(s + w / 2) if callable(top) else top) + float(r.uniform(-1, 1)) * wall.rise
        block(f"{name}-{k}", ring, high, stone, beds, wall.cut, foot, seed * 50 + k)
        s, k = s + w * 0.97, k + 1


def arch(name, feet, foot, tall, thick, stone, beds, seed=1, lean=0.0):
    """A natural arch between two feet (px) that stand `foot` px up, its crown
    `tall` px over them; `thick`: units across at a foot and at the crown."""
    (ax, ay), (bx, by) = feet
    t = np.linspace(0, 1, 260)
    x, y, _ = place(ax + (bx - ax) * t, ay + (by - ay) * t + lean * np.sin(np.pi * t))
    z = (foot + tall * np.sin(np.pi * t) ** 0.62) / UP - 0.05
    path = np.stack([x, y, z], -1)
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.array([0, 1.0, 0])
    up = np.cross(way, side)
    ring = np.linspace(0, math.tau, 150, endpoint=False)
    r = np.interp(np.abs(t - 0.5) * 2, (0, 0.55, 1), (thick[1], thick[1] * 1.12, thick[0]))[:, None]
    n = wn.at((ring[None] * 1.1 + seed * 7).astype(F) * np.ones((len(t), 1), F), (t[:, None] * 9).astype(F) * np.ones((1, len(ring)), F), 1.0, stone.seed * 100 + 21, 4)
    c, s = np.cos(ring)[None], np.sin(ring)[None]
    square = (np.abs(c) ** 3 + np.abs(s) ** 3) ** (-1 / 3)
    rr = r * square * (0.80 + 0.45 * n)
    p = path[:, None] + rr[..., None] * (c[..., None] * up[:, None] + s[..., None] * side * 0.9)
    proud, colour = beds.at(p[..., 2] + (n - 0.5) * 0.03)
    p[..., :2] += (p[..., :2] - path[:, None, :2]) * (proud * 0.10)[..., None]
    return sheet(name, p[..., 0], p[..., 1], p[..., 2], colour * (0.88 + 0.24 * n[..., None]), around=True)
