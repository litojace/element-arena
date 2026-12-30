"""A far land of hill behind hill, for any land's far picture."""
import cv2
import numpy as np

import kit
from camera import FAR
from kinds import GROUND
from noise import fbm, to_linear, wave

F = np.float32
STEP_X, STEP_Y, SOUTH, NORTH, MARGIN = 0.022, 0.03, -2.4, 22.0, 1.0


def ranges(width, hills, colour, seed, plain=6.0, rolling=0.4, rough=0.9, summits=()):
    """`hills` run from side to side, one behind the other: (how far off, how
    tall, how thick, how long from crest to crest, how jagged). From `plain`
    on the land falls away as fast as we look down on it. `colour(x, y, noise,
    height, which)` paints it, `which` being the range a point belongs to (-1
    before the first). `summits` are single mountains: (across, how far off,
    how tall, how wide at the foot). Returns the height at a point."""
    xs, ys = np.arange(-MARGIN, width + MARGIN, STEP_X, F), np.arange(SOUTH, NORTH, STEP_Y, F)
    x, y = np.meshgrid(xs, ys)
    n = lambda size, s, octaves=5: fbm(x.shape, ((NORTH - SOUTH) / size, (xs[-1] - xs[0]) / size), seed + s, octaves)
    noise = dict(wide=n(3.0, 1), mid=n(0.85, 2), fine=n(0.16, 3, 3))
    z = (noise["wide"] - 0.5) * rolling + (noise["mid"] - 0.5) * rolling * 0.3
    z -= np.clip(y - plain, 0, None) * FAR.sin / FAR.cos * 0.96
    which = np.full(x.shape, -1, np.int8)
    for i, (at, tall, thick, long, jag) in enumerate(hills):
        crest = at + 0.6 * wave(xs, seed + 10 + i, long * 1.3)
        peak = tall * (0.60 + 0.40 * wave(xs, seed + 20 + i, long, 3 + round(3 * jag)))
        body = np.exp(-np.abs((y - crest[None]) / thick) ** 1.5)
        z += peak[None] * body * (1 + jag * 0.5 * (noise["mid"] - 0.5))
        which[y > crest[None] - thick * 1.25] = i
    ridge = 1 - np.abs(noise["mid"] * 2 - 1)
    # each with a lower shoulder on both sides, never two alike
    shoulders = [(sx + side * foot * (0.42 + 0.06 * (i % 3)), sy - 0.5, tall * (0.52 + 0.07 * ((i + side) % 3)), foot * 0.62) for i, (sx, sy, tall, foot) in enumerate(summits) for side in (-1, 1)]
    for sx, sy, tall, foot in (*summits, *shoulders):
        d = np.hypot((x - sx) / foot, (y - sy) / (foot * 0.8)) * (1 + 0.75 * (noise["mid"] - 0.5) + 0.35 * (noise["wide"] - 0.5) + 0.22 * (noise["fine"] - 0.5))
        # only on its own foot: past it the plain goes on falling away
        z = np.maximum(z, np.where(d < 1, 0.0, -99.0) + z * 0.3 + tall * np.clip(1 - d, 0, None) ** 1.15 * (0.66 + 0.50 * ridge) - np.clip(sy - plain, 0, None) * FAR.sin / FAR.cos * 0.96)
    z = cv2.GaussianBlur(z.astype(F), (0, 0), 0.8)
    col = colour(x, y, noise, z, which)
    h, w = x.shape
    i = np.arange(h * w).reshape(h, w)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("far-land", np.stack([x, y, z], -1).reshape(-1, 3), faces, _material(rough), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)
    return lambda px, py: float(z[min(h - 1, max(0, int((py - SOUTH) / STEP_Y))), min(w - 1, max(0, int((px - xs[0]) / STEP_X)))])


def _material(rough):
    m = kit.D.materials.new("far-hills")
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    grit = n.add("TexNoise", {"Vector": at, "Scale": 9, "Detail": 7}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grit, 0.3, 0.7, 0.88, 1.12)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.35}, samples=8).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear("#3a2a3c"), n.ramp(ao, 0.8, 0.2, 0, 0.5)))
    n.set("Normal", n.add("Bump", {"Height": grit, "Strength": 0.35, "Distance": 0.05}).outputs[0])
    n.set("Roughness", rough)
    n.set("Specular IOR Level", 0.1)
    return m
