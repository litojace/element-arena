"""The well itself: a shaft of old stones going down, its rim of big worn
ones; in it a dry cracked bed, or the sea up to the brim."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GLASS, THING, WATER
from noise import mix, rgb, smooth, to_linear
from vale.props import stone

import world_noise as wn
from clear_water import thin_water
from standing import earth, faces_of
from stonework import mortar, weathered
from trails_end.things import field_stone

from .views import RADIUS, VIEWS

F = np.float32
DEPTH, FOOT = 0.85, 0.80                # how deep the bed lies, how much of the mouth's width it keeps
RIM = 0.31                              # how wide the rim is: whoever leans over it is hidden from the belly down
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


def wedge(s, a0, a1, r0, r1, low, high, worn=0.022):
    """One stone of a ring, wider outside than in, its upper edges worn."""
    def ring(inset, z):
        turn = inset / r1
        angles = np.linspace(a0 + turn, a1 - turn, 4)
        line = [(r1 - inset, a) for a in angles] + [(r0 + inset, a) for a in angles[::-1]]
        return [(r * math.cos(a), r * math.sin(a), z) for r, a in line]
    levels = [ring(0, low), ring(0, high - worn), ring(worn * 0.4, high - worn * 0.3), ring(worn, high)]
    n = len(levels[0])
    sides = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(3) for i in range(n)]
    s.add([p for level in levels for p in level], sides + [tuple(range(3 * n, 4 * n))])


def rim():
    """One ring of big worn stones cut to the round, mortar between them."""
    s = kit.Shape("well-rim", 81)
    s.use(mortar()).lathe([(RADIUS + 0.012, -0.12), (RADIUS + 0.012, -0.014), (RADIUS + RIM - 0.02, -0.014), (RADIUS + RIM - 0.02, -0.18)], 96, close=False)
    n, r = 26, s.rnd
    edges = [(i + r.uniform(-0.10, 0.10)) * math.tau / n for i in range(n)]
    for i, a in enumerate(edges):
        b = edges[(i + 1) % n] + (math.tau if i == n - 1 else 0)
        s.use(stone(1) if r.random() < 0.45 else old_stone(s))
        wedge(s, a + 0.006, b - 0.006, RADIUS + r.uniform(-0.006, 0.004), RADIUS + RIM + r.uniform(-0.012, 0.012), -0.16, r.uniform(-0.006, 0.006))
    s.use(field_stone())
    for i in range(26):  # its outer foot, bedded in smaller stones
        a = i * math.tau / 26 + r.uniform(-0.08, 0.08)
        s.ball(((RADIUS + RIM + 0.03) * math.cos(a), (RADIUS + RIM + 0.03) * math.sin(a), -0.19), r.uniform(0.05, 0.085), (1.2, 1, 0.8), 3, 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def round_sheet(radius, rings=260, around=720):
    """Points of a flat disc: x, y."""
    r = np.linspace(0.0, 1, rings)[:, None] * radius
    a = np.linspace(0, math.tau, around)[None]
    return (r * np.cos(a)).astype(F), (r * np.sin(a)).astype(F)


def lay(name, x, y, z, colour, material, index):
    me = kit.raw_mesh(name, np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape)[:, ::-1], material, to_linear(colour).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=index)


def plates(x, y, size, seed):
    """A plane split into plates (dry mud, the net of light in water): how far
    each point is from the nearest split, and which plate it lies on."""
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


# The sea's middle, its deep and the net of light in it.
SEA = {"day": ("#0fa0c8", "#08659a", "#7fe2ea"), "night": ("#0b6a92", "#063f66", "#5fb4cf")}
MOON = 2010.0, 675.0                    # where the moon lies on the water by night: the picture's unit and row (paint/well.ts)


def sea(hour="day"):
    """Seawater to the brim: a net of light in it, foam where it laps the
    stones; by night the moon lies on it."""
    middle, deep, light = SEA[hour]
    x, y = round_sheet(RADIUS + 0.03, 480, 1500)
    d = np.hypot(x, y) / RADIUS
    wx, wy = x + (wn.at(x, y, 0.22, 73, 3) - 0.5) * 0.24, y + (wn.at(x, y, 0.22, 74, 3) - 0.5) * 0.24
    net = smooth(0.030, 0.006, plates(wx, wy, 0.21, 79)[0]) * smooth(0.40, 0.62, wn.at(x, y, 0.30, 75, 2))
    col = mix(rgb(middle), rgb(deep), smooth(0.1, 0.95, d))
    col = mix(col, rgb(light), net * 0.60)
    lap = 0.955 + (wn.at(x, y, 0.10, 76, 3) - 0.5) * 0.09
    col = mix(col, rgb("#f4f8ee"), smooth(0, 0.03, d - lap) * 0.9)
    z = BRIM + 0.003 * net + 0.012 * smooth(0, 0.03, d - lap)
    m = kit.D.materials.new("sea-water")
    n = kit.Nodes(m)
    n.set("Base Color", n.add("Attribute", attribute_name="tint").outputs[0])
    n.set("Roughness", 0.16)
    n.set("Specular IOR Level", 0.5)
    lay("sea-water", x, y, z, np.clip(col, 0, 1), m, WATER)
    bubbles()
    if hour == "night":
        moon_on_water()


def moon_on_water():
    """The moon lying on the sea: round, so an ellipse from here, slivers of its
    light on the ripples before and behind it, and a soft halo."""
    x, y = round_sheet(RADIUS * 0.93, 700, 1500)
    unit, row, _ = VIEWS["panel"].seen(x, y, BRIM)
    across, down = unit - MOON[0], row - MOON[1]
    far = np.hypot(across / 74, down / 26)
    sway = 2.2 * np.sin(across / 17 + down / 9)
    line = lambda at, half, thick, west=0: smooth(1.0, 0.45, np.hypot((across + west) / half, (down - at + sway) / thick))
    moon = smooth(1.10, 0.90, far) * (1 - 0.75 * np.maximum(line(-17, 62, 2.4), line(18, 66, 2.6)))
    slivers = np.zeros_like(moon)
    for at, half, thick, bright, west in ((-33, 46, 3.0, 0.70, 8), (-42, 22, 2.4, 0.45, -16), (34, 56, 3.4, 0.80, -7), (45, 30, 3.0, 0.60, 24), (49, 17, 2.4, 0.45, -38), (59, 24, 2.8, 0.40, -4)):
        slivers = np.maximum(slivers, bright * line(at, half, thick, west))
    halo = 0.34 * np.exp(-0.9 * np.maximum(0, np.hypot(across / 170, down / 62) - 0.25) ** 1.5 * 2)
    halo = halo * smooth(1.0, 0.75, np.hypot(x, y) / (RADIUS * 0.93))
    light = np.maximum(moon, slivers)
    shown = np.clip(halo + (0.95 - halo) * light, 0, 0.95)
    col = mix(rgb("#7f9fe0"), rgb("#f3f1ea"), light)
    tint = np.concatenate([to_linear(col).reshape(-1, 3), shown.reshape(-1, 1)], 1)
    me = kit.raw_mesh("moon-on-water", np.stack([x, y, np.full_like(x, BRIM + 0.016)], -1).reshape(-1, 3), faces_of(x.shape)[:, ::-1], thin_water(0.50), tint)
    kit.stand(me, (0, 0, 0), index=GLASS).visible_shadow = False


def bubbles():
    """Air come up from the sea, in little groups near the stones and none in
    the middle, where the royal order floats. One sees the water through them:
    a thin rim, brighter toward the sun, and a glint; no shadow. Drawn long
    away from us, since the picture is pressed flat."""
    r = np.random.default_rng(78)
    x, y = round_sheet(1.0, 70, 90)
    d = np.hypot(x, y)
    sunward = 0.5 + 0.5 * (0.7 * y - 0.7 * x) / np.maximum(d, 1e-3)
    rim = smooth(0.74, 0.86, d) * smooth(1.0, 0.94, d) * (0.32 + 0.48 * sunward)
    glint = smooth(0.17, 0.09, np.hypot(x + 0.36, y - 0.38))
    shown = np.clip(0.07 + rim + 0.9 * glint, 0, 0.95)
    tint = np.concatenate([np.broadcast_to(to_linear(rgb("#e6fbfa")), (d.size, 3)), shown.reshape(-1, 1)], 1)
    skin, taken = thin_water(0.45), []
    for turn, far, many in ((0.20, 0.82, 4), (0.62, 0.87, 2), (1.02, 0.84, 3), (2.08, 0.85, 3), (2.45, 0.80, 4), (2.92, 0.84, 4)):
        for _ in range(many):
            size = float(r.choice((0.006, 0.009, 0.012, 0.016)))
            a, k = turn + float(r.normal(0, 0.05)), RADIUS * far + float(r.normal(0, 0.03))
            at = k * math.cos(a), k * math.sin(a)
            if any(math.hypot(at[0] - u, (at[1] - v) / 2.6) < 0.8 * (size + s) for u, v, s in taken):
                continue
            taken.append((*at, size))
            co = np.stack([at[0] + size * x, at[1] + 2.6 * size * y, np.full_like(x, BRIM + 0.02)], -1)
            me = kit.raw_mesh("bubble", co.reshape(-1, 3), faces_of(x.shape)[:, ::-1], skin, tint)
            kit.stand(me, (0, 0, 0), index=GLASS).visible_shadow = False
