"""The court's floor and the canyon's: one sheet of sand, calm where people
fight, richer toward the rim."""
import tools  # noqa: F401
import kit
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth, to_linear
from scipy.spatial import cKDTree

import world_noise as wn

F = np.float32
# The middle is as light as the court before it: every fighter, light or
# dark, and every floor mark was tuned to read on that.
MID, LIT, DEEP = "#a4876e", "#af9479", "#97785e"
LOOSE, LOOSE_LIT = "#c4ad92", "#d9c6ab"
PAN, PAN_LIT, CRACK = "#ad957f", "#bea996", "#70523f"
RUST = "#9c6a4e"


def steps(points):
    """Places along a line: (from, to, how far apart) one after another."""
    return np.concatenate([np.arange(a, b, d, dtype=np.float64) for a, b, d in points])


def along(v, near, far):
    return smooth(near, far, v)


def outside(px, py, w, h):
    """How far past the court's edge a point lies (px; below 0 inside)."""
    return np.maximum(np.maximum(-px, px - w), np.maximum(-py, py - h))


def band_cover(band, px, py):
    """How much of a wind band's loose sand lies here: all inside, a ragged
    edge a few px wide, exactly where the wind blows."""
    dx = np.minimum(px - band["x"], band["x"] + band["w"] - px)
    dy = np.minimum(py - band["y"], band["y"] + band["h"] - py)
    ragged = (wn.at(px, py, 46, 81) - 0.5) * 16 + (wn.at(px, py, 11, 83, 3) - 0.5) * 7
    return smooth(-5, 11, np.minimum(dx * 0.55, dy) + ragged)


def ripples(phase, lee=0.72):
    """A wind ripple across one wavelength: a gentle rise, then a steep fall."""
    f = phase - np.floor(phase)
    t = np.where(f < lee, f / lee, (1 - f) / (1 - lee))
    return t * t * (3 - 2 * t)


def mix_flat(a, b, t):
    return a * (1 - t) + b * t


def pans(px, py, places, seed=5):
    """Dried mud broken into plates: how much of it lies here, and how near a
    crack each point is."""
    cover = np.zeros(px.shape, F)
    # the plates' sides are never quite straight
    bent = px + (wn.at(px, py, 16, 52, 3) - 0.5) * 9, py + (wn.at(px, py, 16, 53, 3) - 0.5) * 6
    for x, y, r in places:
        d = np.hypot((px - x) / r, (py - y) / (r * 0.62)) + (wn.at(px, py, 40, 51) - 0.5) * 0.7
        cover = np.maximum(cover, smooth(1.0, 0.62, d))
    gap = np.full(px.shape, 9.0, F)
    on = cover > 0.01
    if on.any():
        r = np.random.default_rng(seed)
        # the same plates whatever part of the world is asked for
        x0, x1, y0, y1 = -1100, 2700, -120, 1900
        size = 17.0
        gx, gy = np.meshgrid(np.arange(x0, x1, size), np.arange(y0, y1, size * 0.65))
        seeds = np.stack([gx.ravel() + r.uniform(-0.42, 0.42, gx.size) * size, (gy.ravel() + r.uniform(-0.42, 0.42, gx.size) * size * 0.65) / 0.65], -1)
        seeds = seeds[r.random(len(seeds)) > 0.22]  # some plates are much bigger
        d, _ = cKDTree(seeds).query(np.stack([bent[0][on], bent[1][on] / 0.65], -1), k=2)
        gap[on] = (d[:, 1] - d[:, 0]).astype(F)
    return cover, gap


class Floor:
    """The sand's height (units) and colour at any world px."""

    def __init__(self, lens, pans_at, shelf):
        self.lens, self.plan, self.pans_at, self.shelf = lens, lens.plan, pans_at, shelf

    def at(self, px, py):
        w, h = self.plan["width"], self.plan["height"]
        n = lambda size, k, o=4, flat=0.65: wn.at(px, py / flat, size, k, o)
        out = outside(px, py, w, h)
        wild = smooth(-110, 60, out)            # 0 where people fight, 1 past the edge
        big, mid, fine, grain = n(340, 1), n(110, 2), n(26, 3), n(5, 4, 3)
        z = (big - 0.5) * 0.05 + (mid - 0.5) * (0.020 + 0.10 * wild)
        # the wind's long ripples: hardly there in the middle, plain outside
        wander = (n(150, 6) - 0.5) * 5.0
        long_ = ripples((py / 0.65 + px * 0.30) / 21.0 + wander)
        rippled = smooth(0.40, 0.66, n(210, 7)) * (0.16 + 0.84 * wild)
        z = z + long_ * rippled * 0.026 + (fine - 0.5) * 0.008 + (grain - 0.5) * 0.006
        colour = mix(rgb(DEEP), rgb(MID), smooth(0.28, 0.52, mid * 0.45 + big * 0.55))
        colour = mix(colour, rgb(LIT), smooth(0.50, 0.74, mid * 0.45 + big * 0.55))
        colour = colour * (1 + (long_ - 0.5) * rippled * 0.10 + (fine - 0.5) * 0.09 + (grain - 0.5) * 0.10)[..., None]
        colour = mix(colour, rgb(RUST), smooth(0.56, 0.74, n(260, 9)) * (0.10 + 0.30 * wild))
        # a low bank all along the court's left, right and front edges
        side = np.minimum(np.minimum(px, w - px), h - py)
        bank = np.exp(-((side + 14 + (mid - 0.5) * 26) / np.where(side > -14, 17, 34)) ** 2) * (py > -10)
        z = z + bank * (0.13 + 0.05 * mid)
        # its far foot in shade: the court's end is plain at a glance
        foot = np.exp(-((side + 58 + (mid - 0.5) * 26) / 20) ** 2) * (py > -10)
        colour = mix(mix(colour, rgb(DEEP), foot * 0.7), mix(rgb(LOOSE), rgb(LOOSE_LIT), 0.5), bank * 0.85)
        for band in self.plan["bands"]:
            z, colour = self.blown(band, px, py, z, colour, fine, grain)
        cover, gap = pans(px, py, self.pans_at)
        crack = smooth(3.4, 0.6, gap) * cover
        plate = smooth(0, 9, gap)
        pan = mix(rgb(PAN), rgb(PAN_LIT), smooth(0.3, 0.7, fine)) * (0.95 + 0.08 * plate)[..., None]
        colour = mix(mix(colour, pan, cover * 0.58), rgb(CRACK), crack * 0.34)
        z = z * (1 - cover * 0.7) + cover * 0.012 * plate - crack * 0.022
        return self.shelf(px, py, z, colour)

    def blown(self, band, px, py, z, colour, fine, grain):
        """A wind band: paler loose sand in short ripples across the wind."""
        cover = band_cover(band, px, py)
        if not (cover > 0).any():
            return z, colour
        # two sets of ripples a little apart: their crests fork and die out
        wander = (wn.at(px, py, 90, 61) - 0.5) * 95 + (wn.at(px, py, 24, 62, 3) - 0.5) * 11
        crest = ripples((px + wander) * band["dir"] / 21.0, 0.72)
        other = ripples((px * 0.97 + py * 0.34 + wander * 1.15) * band["dir"] / 17.0, 0.72)
        crest = mix_flat(crest, other, smooth(0.44, 0.56, wn.at(px, py, 74, 64)))
        soft = 0.45 + 0.55 * smooth(0.36, 0.62, wn.at(px, py, 52, 63))
        z = z + cover * (0.018 + crest * 0.017 * soft)
        sandy = mix(rgb(LOOSE), rgb(LOOSE_LIT), 0.20 + 0.45 * crest * soft) * (1 + (fine - 0.5) * 0.07 + (grain - 0.5) * 0.10)[..., None]
        return z, mix(colour, sandy, cover * 0.50)

    def height(self, x, y):
        """The ground's height under one point (units)."""
        px, py = np.array([[x * 100]], F), np.array([[self.lens.row(y)]], F)
        return float(self.at(px, py)[0][0, 0])

    def lay(self, xs, rows):
        """The sheet itself, a point at each of `xs` and `rows` (world px)."""
        px, py = (v.astype(F) for v in np.meshgrid(xs, rows))
        z, colour = self.at(px, py)
        y = self.lens.y_at(py)
        co = np.stack([px / 100, y, z], -1).reshape(-1, 3)
        i = np.arange(px.size).reshape(px.shape)
        faces = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
        mesh = kit.raw_mesh("sand", co, faces, skin(), to_linear(np.clip(colour, 0, 1)).reshape(-1, 3))
        return kit.stand(mesh, (0, 0, 0), index=GROUND)


def skin():
    """Sand: its own colours, a fine grain, shade under what stands on it."""
    m = kit.D.materials.new("court-sand")
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    grit = n.add("TexNoise", {"Vector": at, "Scale": 60, "Detail": 4}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grit, 0.3, 0.7, 0.95, 1.05)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.22}, samples=8).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear("#5a3030"), n.ramp(ao, 0.88, 0.30, 0, 0.55)))
    n.set("Roughness", 0.97)
    n.set("Specular IOR Level", 0.06)
    return m
