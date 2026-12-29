"""The marsh's ground: how high it is, where grass grows, and its painted picture.
Reads the page's own layout, so the ground is worn and shaded where things stand.

    python -m marsh.ground [picture size]     → out/ground.webp, out/land.bin
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

from kit.paint import Noise, mix, ramp, rgb, step

LAYOUT = json.load(open("../page/src/world/layout.json"))
LAND, POND, FIELD, LEVEL = (LAYOUT[k] for k in ("land", "pond", "field", "levels"))
noise = Noise(51)
flat = lambda x, z, scale, oct=3, seed=0.0: noise(np.column_stack([x.ravel(), z.ravel(), np.full(x.size, seed)]), scale, oct).reshape(x.shape)

GRASS = [rgb(h) for h in ("#456e30", "#5f8a38", "#7fa342", "#a3b754")]
EARTH = [rgb(h) for h in ("#4d3823", "#735334", "#957049", "#b8925f")]
BLADES = [rgb(h) for h in ("#426a2f", "#5b8536", "#7a9e40", "#9fb552", "#c0cb6c")]


def spots(n):
    """The land as an n × n sheet: x and z of each spot, rows from the north."""
    at = (np.arange(n) + 0.5) / n * LAND["size"]
    return np.meshgrid(LAND["x"] + at, LAND["z"] + at)


def shore(x, z):
    """How far inside the island's edge, in metres (minus: out in the lake)."""
    wave = 0.7 * (flat(x, z, 0.55, 2, 3.0) - 0.5) + 0.25 * (flat(x, z, 2.1, 2, 5.0) - 0.5)
    sides = np.where(z < FIELD["north"] - 0.4, 12.3, FIELD["x"] + 0.95)
    return np.minimum(np.minimum(sides - np.abs(x), FIELD["south"] + 0.95 - z), z + 11.6) + wave


def to_path(x, z):
    d = np.full(x.shape, 99.0)
    for a, b in zip(LAYOUT["path"], LAYOUT["path"][1:]):
        a, b = np.array(a), np.array(b)
        t = np.clip(((x - a[0]) * (b - a)[0] + (z - a[1]) * (b - a)[1]) / ((b - a) ** 2).sum(), 0, 1)
        d = np.minimum(d, np.hypot(x - a[0] - t * (b - a)[0], z - a[1] - t * (b - a)[1]))
    return d


def to_solids(x, z):
    """Distance to what stands on the field (its foot), in metres."""
    d = np.full(x.shape, 99.0)
    feet = [(p, s) for p in LAYOUT["pieces"] for s in p.get("solid", [])]
    for p, (sx, sz, r) in feet:
        a = np.radians(p["turn"])
        cx, cz = p["x"] + sx * np.cos(a) + sz * np.sin(a), p["z"] - sx * np.sin(a) + sz * np.cos(a)
        d = np.minimum(d, np.hypot(x - cx, z - cz) - r)
    for t in LAYOUT["dummies"] + LAYOUT["willows"]:
        d = np.minimum(d, np.hypot(x - t["x"], z - t["z"]) - 0.36 * t.get("size", 0.7))
    return d


def to_flats(x, z):
    """Distance to the stones and planks one walks on."""
    d = np.full(x.shape, 99.0)
    for p in LAYOUT["pieces"]:
        k = p.get("size", 1)
        if p["piece"] in ("step", "rockC"):
            d = np.minimum(d, np.hypot(x - p["x"], z - p["z"]) - (0.44 if p["piece"] == "step" else 0.28) * k)
        if p["piece"] == "walk":
            a = np.radians(p["turn"])
            dx, dz = x - p["x"], z - p["z"]
            u, v = dx * np.cos(a) - dz * np.sin(a), dx * np.sin(a) + dz * np.cos(a)
            d = np.minimum(d, np.maximum(np.abs(u) - 1.3, np.abs(v) - 0.62))
    return d


def height(x, z):
    e = shore(x, z)
    pond = np.hypot(x - POND["x"], z - POND["z"]) + 0.16 * (flat(x, z, 1.6, 2, 9.0) - 0.5)
    h = 0.09 * (flat(x, z, 0.5, 2) - 0.5)
    h = h * step(0.0, 0.5, to_solids(x, z)) * step(0.0, 0.4, to_flats(x, z))
    h = h + (LEVEL["plateau"] - h) * step(FIELD["north"] - 0.3, FIELD["north"] - 0.62, z)
    h = h - 0.03 * step(0.75, 0.2, to_path(x, z)) * (z > FIELD["north"])
    h = h - 0.75 * step(POND["r"] + 0.12, POND["r"] - 0.75, pond) ** 0.8
    drop = np.where(z < FIELD["north"] - 0.4, 2.6, 1.45)
    return h - drop * step(0.42, -0.35, e)


def on_bank(x, z):
    """1 on the earth bank's turfed top, which stands over this ground."""
    return ((z < FIELD["north"] + 0.06) & (z > FIELD["north"] - 1.5) & (np.abs(x) < 11.9)).astype(float)


def bare(x, z):
    """0 full turf … 1 bare earth."""
    ragged = 0.9 * (flat(x, z, 1.5, 3, 1.0) - 0.5) + 0.5 * (flat(x, z, 6.0, 2, 2.0) - 0.5)
    pond = np.hypot(x - POND["x"], z - POND["z"]) - POND["r"]
    path = step(0.72, 0.12, to_path(x, z) + 0.55 * ragged) * 0.92
    around = step(0.62, 0.1, pond + 0.55 * ragged)
    trod = np.zeros(x.shape)
    for d in LAYOUT["dummies"]:
        trod = np.maximum(trod, step(1.15, 0.35, np.hypot(x - d["x"], (z - d["z"]) * 1.1) + 0.75 * ragged) * 0.9)
    foot = step(FIELD["north"] + 0.4, FIELD["north"] + 0.05, z + 0.4 * ragged) * (z > FIELD["north"] - 0.5)
    lip = on_bank(x, z)
    edge = step(0.62, 0.28, shore(x, z) + 0.2 * ragged)
    return np.max([path, around, trod, foot * 0.9, edge, step(0.1, -0.02, to_flats(x, z))], axis=0) * (1 - lip)


def turf(x, z, dirt):
    """How thick and tall the 3D grass stands, 0 … 1."""
    thick = (1 - step(0.25, 0.7, dirt)) * step(-0.02, 0.1, to_solids(x, z))
    return np.maximum(thick, on_bank(x, z)) * (0.62 + 0.75 * (flat(x, z, 0.9, 2, 7.0) - 0.5))


def picture(n):
    x, z = spots(n)
    dirt = bare(x, z)
    big = 0.5 + 1.25 * (flat(x, z, 0.32, 2, 4.0) - 0.5) + 0.5 * (flat(x, z, 1.3, 2, 6.0) - 0.5)
    fine = flat(x, z, 14.0, 2, 8.0)
    four = lambda t, c: ramp(np.clip(t, 0, 1).ravel(), [(i / (len(c) - 1), v) for i, v in enumerate(c)]).reshape(*t.shape, 3)
    grass = four(big + 0.18 * (fine - 0.5), GRASS)
    img = Image.fromarray((np.clip(grass, 0, 1) * 255).astype(np.uint8))
    blades(img, big, n)
    grass = np.asarray(img.filter(ImageFilter.GaussianBlur(0.6))) / 255.0
    clod = flat(x, z, 5.0, 3, 12.0)
    earth = four(0.5 + 1.0 * (clod - 0.5) + 0.5 * (fine - 0.5), EARTH)
    img = Image.fromarray((np.clip(earth, 0, 1) * 255).astype(np.uint8))
    pebbles(img, n)
    earth = np.asarray(img) / 255.0
    # Turf stands a little proud of the earth: a dark line under its ragged edge, a lit one on it.
    m = step(0.38, 0.56, dirt + 0.3 * (fine - 0.5))
    lip = ndimage.gaussian_filter(m, n / 900) - m
    c = grass + (earth - grass) * m[..., None]
    c = c * (1 - 0.75 * np.clip(-lip, 0, 1) * m)[..., None] * (1 + 0.35 * np.clip(lip, 0, 1) * (1 - m))[..., None]
    wet = step(0.55, -0.1, np.hypot(x - POND["x"], z - POND["z"]) - POND["r"])
    wet = np.maximum(wet, step(0.2, -0.3, shore(x, z)))
    c = c * (1 - 0.42 * wet[..., None] * (1 - rgb("#a8b48c")) - 0.22 * wet[..., None])
    sand = step(-0.35, -1.6, np.hypot(x - POND["x"], z - POND["z"]) - POND["r"])
    c = c + (rgb("#7f8f63") * (0.8 + 0.5 * clod[..., None]) - c) * (0.6 * sand[..., None])
    # Contact shade under each thing, a dusky one, wider than it is dark.
    s = to_solids(x, z)
    shut = 0.6 * step(0.32, -0.05, s) + 0.22 * step(1.1, 0.0, s) + 0.4 * step(0.09, -0.02, to_flats(x, z)) * (to_flats(x, z) > -0.4)
    under = (z > FIELD["north"] + 0.06) * (0.5 * step(FIELD["north"] + 0.7, FIELD["north"], z) + 0.15 * step(FIELD["north"] + 2, FIELD["north"], z))
    shut = np.clip(shut + under, 0, 0.85)
    c = c * (1 - shut[..., None] * (1 - rgb("#5c5560")))
    Image.fromarray((np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8)).save("../out/ground.webp", quality=88, method=6)


def blades(img, big, n):
    """Short brush strokes, lighter towards the sun's side, all over the turf."""
    rng = np.random.default_rng(4)
    pen = ImageDraw.Draw(img)
    count = int(n * n / 42)
    at = rng.uniform(0, n, (count, 2))
    tone = np.clip(big[at[:, 1].astype(int), at[:, 0].astype(int)] + rng.normal(0, 0.17, count), 0, 1)
    colors = (ramp(tone, [(i / 4, v) for i, v in enumerate(BLADES)]) * 255).astype(int)
    lean = rng.normal(0, 0.45, count)
    size = rng.uniform(4, 10, count) * n / 2048
    for (x, y), c, a, l in zip(at, colors, lean, size):
        pen.line([x, y, x + np.sin(a) * l, y - np.cos(a) * l], fill=tuple(c), width=max(1, round(n / 1100)))


def pebbles(img, n):
    rng = np.random.default_rng(6)
    pen = ImageDraw.Draw(img)
    k = n / 2048
    for x, y in rng.uniform(0, n, (int(9000), 2)):
        r = rng.uniform(1.0, 3.6) * k * (1.7 if rng.random() < 0.06 else 1)
        v = rng.uniform(0.75, 1.2)
        c = (rgb("#a9977a" if rng.random() < 0.6 else "#8e8f80") * v * 255).clip(0, 255).astype(int)
        pen.ellipse([x - r, y - r * 0.6 + 1.3 * k, x + r, y + r * 0.8 + 1.6 * k], fill=(66, 47, 31))
        pen.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.7], fill=tuple(c))
        pen.ellipse([x - r * 0.6, y - r * 0.65, x + r * 0.25, y], fill=tuple((c * 1.13).clip(0, 255).astype(int)))


def land():
    k = LAND["steps"]
    at = np.arange(k + 1) / k * LAND["size"]
    x, z = np.meshgrid(LAND["x"] + at, LAND["z"] + at)
    mm = np.round(height(x, z) * 1000).astype("<i2")
    thick = (np.clip(turf(x, z, bare(x, z)), 0, 1) * 255).astype(np.uint8)
    open("../out/land.bin", "wb").write(mm.tobytes() + thick.tobytes())


if __name__ == "__main__":
    land()
    picture(int(sys.argv[1]) if len(sys.argv) > 1 else 2048)
