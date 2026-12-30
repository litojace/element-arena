"""The well itself: a shaft of old stones going down, its rim of big worn
ones; in it a dry cracked bed, or the sea up to the brim."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING, WATER
from noise import mix, rgb, smooth, to_linear
from vale.props import stone

import world_noise as wn
from standing import earth, faces_of
from stonework import mortar, weathered
from trails_end.things import field_stone

from .views import RADIUS

F = np.float32
DEPTH, FOOT, RIM = 0.85, 0.80, 0.24     # how deep the bed lies, how much of the mouth's width it keeps, how wide the rim
BRIM = -0.055                           # where the sea stands


def old_stone(s):
    k = s.rnd.random()
    return field_stone() if k < 0.45 else weathered() if k < 0.75 else stone(s.rnd.randrange(2))


def round_wall():
    """Course under course, single stones, joints broken."""
    s = kit.Shape("well-shaft", 66)
    narrow = lambda z: RADIUS * (1 + (1 - FOOT) * z / DEPTH)
    s.use(mortar()).lathe([(narrow(0) + 0.02, 0.0), (narrow(-DEPTH) + 0.02, -DEPTH)], 72, close=False)
    courses, n = 8, 24
    high = DEPTH / courses
    for j in range(courses):
        z = -(j + 0.5) * high
        edges = np.cumsum([s.rnd.uniform(0.75, 1.25) for _ in range(n)])
        edges = np.concatenate([[0], edges]) / edges[-1] * math.tau + j * 0.13
        for a, b in zip(edges, edges[1:]):
            m, r = (a + b) / 2, narrow(z) + 0.05 + s.rnd.uniform(-0.012, 0.008)
            s.use(old_stone(s)).box((r * math.cos(m), r * math.sin(m), z), (0.10, r * (b - a) - 0.014, high - 0.014), 0.018, (0, 0, m))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rim():
    """One ring of big worn stones, smooth on the side the ropes ran over."""
    s = kit.Shape("well-rim", 81)
    n = 28
    for i in range(n):
        a = (i + 0.5) * math.tau / n
        wide = math.tau * (RADIUS + RIM / 2) / n - 0.012
        r = RADIUS + RIM / 2 + s.rnd.uniform(-0.006, 0.012)
        s.use(stone(1) if s.rnd.random() < 0.45 else old_stone(s))
        s.box((r * math.cos(a), r * math.sin(a), -0.07 + s.rnd.uniform(-0.006, 0.006)), (RIM, wide * 0.985, 0.15), 0.035, (s.rnd.uniform(-0.015, 0.015), s.rnd.uniform(-0.015, 0.015), a + s.rnd.uniform(-0.02, 0.02)))
    s.use(field_stone())
    for i in range(26):  # its outer foot, bedded in smaller stones
        a = i * math.tau / 26 + s.rnd.uniform(-0.08, 0.08)
        s.ball(((RADIUS + RIM + 0.05) * math.cos(a), (RADIUS + RIM + 0.05) * math.sin(a), -0.17), s.rnd.uniform(0.05, 0.085), (1.2, 1, 0.8), 3, 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def round_sheet(radius, rings=260, around=720):
    """Points of a flat disc: x, y."""
    r = np.linspace(0.002, 1, rings)[:, None] * radius
    a = np.linspace(0, math.tau, around)[None]
    return (r * np.cos(a)).astype(F), (r * np.sin(a)).astype(F)


def lay(name, x, y, z, colour, material, index):
    me = kit.raw_mesh(name, np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape)[:, ::-1], material, to_linear(colour).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=index)


def plates(x, y, size, seed):
    """Mud split into plates: how far each point is from the nearest split,
    and which plate it lies on."""
    r = np.random.default_rng(seed)
    spots = r.uniform(-0.9, 0.9, (int((1.8 / size) ** 2), 2)).astype(F)
    near, following, which = np.full_like(x, 9.0), np.full_like(x, 9.0), np.zeros_like(x)
    for i, (cx, cy) in enumerate(spots):
        d = np.hypot(x - cx, y - cy)
        closer = d < near
        following = np.where(closer, near, np.minimum(following, d))
        which = np.where(closer, (i * 0.618) % 1, which)
        near = np.where(closer, d, near)
    return following - near, which


def dry_bed():
    """Cracked mud, its plates' rims curled up, pebbles and a few leaves."""
    x, y = round_sheet(RADIUS * FOOT + 0.04)
    wx, wy = x + (wn.at(x, y, 0.16, 1, 3) - 0.5) * 0.06, y + (wn.at(x, y, 0.16, 2, 3) - 0.5) * 0.06
    edge, plate = plates(wx, wy, 0.17, 68)
    split = smooth(0.026, 0.010, edge)
    curl = smooth(0.02, 0.035, edge) * smooth(0.10, 0.04, edge)
    z = -DEPTH + 0.02 * curl - 0.04 * split + 0.02 * (plate - 0.5)
    mud = mix(rgb("#a98058"), rgb("#c9a273"), wn.at(x, y, 0.2, 3, 4))
    mud = mix(mud * (0.92 + 0.16 * plate[..., None]), rgb("#4d3428"), split)
    lay("dry-bed", x, y, z, np.clip(mud, 0, 1), earth(), THING)
    s = kit.Shape("bed-things", 71)
    r = s.rnd
    for _ in range(26):
        a, d = r.uniform(0, math.tau), RADIUS * FOOT * r.uniform(0.62, 0.97)
        s.use(field_stone()).ball((d * math.cos(a), d * math.sin(a), -DEPTH + 0.01), r.uniform(0.012, 0.036), (1.2, 1, 0.7), 2, 0.3)
    for i in range(9):
        a, d = r.uniform(0, math.tau), RADIUS * FOOT * r.uniform(0.3, 0.8)
        s.use(kit.hue(("#d98a3c", "#b9a04a")[i % 2], worn=0)).ball((d * math.cos(a), d * math.sin(a), -DEPTH + 0.03), 0.036, (1.3, 0.55, 0.16), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def sea():
    """Seawater to the brim: a net of light in it, foam where it laps the
    stones."""
    x, y = round_sheet(RADIUS + 0.03)
    d = np.hypot(x, y) / RADIUS
    wx, wy = x + (wn.at(x, y, 0.35, 73, 3) - 0.5) * 0.26, y + (wn.at(x, y, 0.35, 74, 3) - 0.5) * 0.26
    net = 1 - np.abs(2 * wn.at(wx, wy, 0.17, 75, 2) - 1)
    col = mix(rgb("#2f9fae"), rgb("#17637f"), smooth(0.1, 0.95, d))
    col = mix(col, rgb("#8fe0d6"), smooth(0.88, 0.98, net) * 0.55)
    lap = 0.955 + (wn.at(x, y, 0.10, 76, 3) - 0.5) * 0.09
    col = mix(col, rgb("#f4f8ee"), smooth(0, 0.03, d - lap) * 0.9)
    z = BRIM + 0.006 * (net - 0.6) + 0.012 * smooth(0, 0.03, d - lap)
    m = kit.D.materials.new("sea-water")
    n = kit.Nodes(m)
    n.set("Base Color", n.add("Attribute", attribute_name="tint").outputs[0])
    n.set("Roughness", 0.16)
    n.set("Specular IOR Level", 0.5)
    lay("sea-water", x, y, z, np.clip(col, 0, 1), m, WATER)
    s = kit.Shape("bubbles", 77)
    for i in range(70):
        a = s.rnd.uniform(0, math.tau)
        k = RADIUS * s.rnd.uniform(0.88, 0.985)
        s.use(kit.hue("#e9f7f1", rough=0.2, worn=0, mottle=0)).ball((k * math.cos(a), k * math.sin(a), BRIM + 0.004), s.rnd.uniform(0.006, 0.017), (1, 1, 0.6), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=WATER)


