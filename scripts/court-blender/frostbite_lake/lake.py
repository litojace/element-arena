"""The frozen lake, exactly on the circle where fighters slide: clear teal ice
with depth in it, in a low bank of snow. Its rim is the rule's own line."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LITTLE, THING
from noise import mix, rgb, smooth, to_linear

import world_noise as wn
from game_view import place

from . import palette as P
from . import skins

F = np.float32
FINE = 0.6            # px between the points the ice is painted on
HOLE = 0.47, 0.37     # where somebody fished, in the lake's radius from its middle
LIGHT_FROM = -0.72, -0.69


def of(hazards):
    return [(h["x"], h["y"], h["radius"]) for h in hazards if h["kind"] == "ice"]


def shore(x, y, hazards, colour, up, noise):
    """The snow pushed up round the ice, and the hollow the ice lies in."""
    for cx, cy, r in of(hazards):
        out = np.hypot(x - cx, y - cy) - r
        lump = smooth(0.32, 0.66, noise(x, y, 27, 60, 2))
        wide = 20 + 16 * (noise(x, y, 74, 61, 2) - 0.5)
        # Toward us it stays low, so that the whole ice shows.
        near = smooth(0.1, 0.8, (y - cy) / np.maximum(r + out, 1))
        heap = smooth(-1, 8 + 9 * near, out) * smooth(wide + 8, wide * 0.5, out)
        up = up * (1 - smooth(30, 4, out)) + heap * (6.0 + 6.5 * lump) * (1 - 0.5 * near) - 4.0 * smooth(0.5, -2, out)
        colour = mix(colour, rgb(P.SNOW_LIT), heap * 0.75)
        # Its far side turns from the sun; behind it lies a soft blue shade.
        turned = ((x - cx) * LIGHT_FROM[0] + (y - cy) * LIGHT_FROM[1]) / np.maximum(r + out, 1)
        colour = mix(colour, rgb(P.SNOW_LEE), smooth(wide * 0.5, wide + 4, out) * smooth(wide + 30, wide + 8, out) * smooth(0.5, -0.6, turned) * 0.55)
    return colour, up


def _line(x, y, points, wide):
    """How much of a stroke through the points each place has."""
    out, n = np.zeros(x.shape, F), len(points) - 1
    for k, ((ax, ay), (bx, by)) in enumerate(zip(points, points[1:])):
        dx, dy = bx - ax, by - ay
        u = np.clip(((x - ax) * dx + (y - ay) * dy) / max(dx * dx + dy * dy, 1e-6), 0, 1)
        here = wide * (1 - 0.62 * (k + u) / n)  # it runs out to a hair
        out = np.maximum(out, smooth(here, here * 0.3, np.hypot(x - ax - u * dx, y - ay - u * dy)))
    return out


def _crack(r, at, way, long, parts=6):
    """Ice breaks in straight pieces, turning a little at each."""
    points, (x, y) = [at], at
    for _ in range(parts):
        way += r.uniform(-0.30, 0.30)
        x, y = x + math.cos(way) * long / parts, y + math.sin(way) * long / parts
        points.append((x, y))
    return points, way


def cracks(x, y, radius):
    """The great cracks from rim to rim and their branches; for each place the
    white line on top, and the broken face that goes down into the ice."""
    r = np.random.default_rng(14)
    white, face = np.zeros_like(x), np.zeros_like(x)
    lines = []
    for a, long in ((-2.55, 1.75), (0.35, 1.15), (1.9, 1.35), (-0.9, 0.95)):
        start = (math.cos(a) * radius * 0.97, math.sin(a) * radius * 0.97)
        main, _ = _crack(r, start, a + math.pi + r.uniform(-0.25, 0.25), long * radius, 8)
        lines.append((main, 1.0, 11.0))
        for k in (2, 4, 6):
            branch, _ = _crack(r, main[k], a + math.pi + r.choice((-1, 1)) * r.uniform(0.6, 1.1), radius * r.uniform(0.22, 0.5), 4)
            lines.append((branch, 0.7, 6.0))
    for points, wide, deep in lines:
        white = np.maximum(white, _line(x, y, points, wide))
        # The face slants away under the surface: pale, and fainter with depth.
        for step in range(1, 7):
            down = deep * step / 6
            face = np.maximum(face, _line(x - down * 0.55, y - down, points, 1.7) * (1 - step / 7.5))
    return white, face


def skated(x, y, radius):
    """Curves that blades have cut: fine, in pairs, each one sweep."""
    r = np.random.default_rng(22)
    out = np.zeros_like(x)
    for _ in range(9):
        a, d, big = r.uniform(0, math.tau), radius * r.uniform(0.1, 0.55), radius * r.uniform(0.3, 0.75)
        cx, cy, start, turn = math.cos(a) * d, math.sin(a) * d, r.uniform(0, math.tau), r.uniform(0.7, 1.9)
        way = np.mod(np.arctan2(y - cy, x - cx) - start, math.tau)
        inside = smooth(0, 0.25, way) * smooth(turn, turn - 0.35, way)
        ring = np.abs(np.hypot(x - cx, y - cy) - big)
        out = np.maximum(out, np.maximum(smooth(0.9, 0.3, ring), 0.7 * smooth(0.8, 0.25, np.abs(ring - 3.2))) * inside)
    return out


def bubbles(x, y, radius):
    """Air that froze on its way up: pale flat rounds, one over the other."""
    r = np.random.default_rng(31)
    out = np.zeros_like(x)
    for cx, cy, many, spread in ((-0.50, 0.38, 13, 13), (0.16, -0.56, 11, 11), (-0.16, 0.70, 8, 9), (0.66, -0.22, 8, 9)):
        for _ in range(many):
            a, d = r.uniform(0, math.tau), spread * math.sqrt(r.random())
            size, deep = r.uniform(1.0, 3.3), r.uniform(0.25, 0.75)
            away = np.hypot(x - cx * radius - math.cos(a) * d * 1.4, (y - cy * radius - math.sin(a) * d) / 0.75)
            out = np.maximum(out, np.maximum(smooth(size, size * 0.6, away) * 0.45, smooth(1.0, 0.3, np.abs(away - size))) * (1 - deep * 0.7))
    return out


def painted(x, y, radius):
    """The ice's color, by px from the lake's middle."""
    at = lambda wide, seed, octaves=4, ax=1.0, ay=1.0: wn.at((x * ax).astype(F), (y * ay / 0.65).astype(F), wide, 760 + seed, octaves)
    away = np.hypot(x, y) / radius
    cloud, broad = at(46, 1), at(120, 2, 3)
    deep = np.clip(1 - away + (broad - 0.5) * 0.55 + (cloud - 0.5) * 0.16, 0, 1)
    colour = np.stack([np.interp(deep, (0.02, 0.22, 0.55, 0.9), [rgb(c)[i] for c in P.ICE]) for i in range(3)], -1)
    # Milky where it froze fast.
    colour = mix(colour, rgb(P.ICE_CLOUD), 0.50 * smooth(0.54, 0.72, cloud * 0.6 + at(19, 3) * 0.4))
    # The morning sky lies on it in long soft bands.
    sheen = smooth(0.50, 0.74, at(150, 4, 3, 0.45, 1.15)) * smooth(1.0, 0.6, away)
    colour = mix(colour, rgb("#d5ebf2"), 0.30 * sheen)
    white, face = cracks(x, y, radius)
    colour = mix(colour, rgb(P.ICE_CLOUD), face * 0.50)
    colour = mix(colour, rgb(P.ICE_WHITE), bubbles(x, y, radius) * 0.52)
    colour = mix(colour, rgb(P.ICE_WHITE), skated(x, y, radius) * 0.30)
    colour = mix(colour, rgb(P.ICE_WHITE), white * 0.72)
    # Snow blown over it in thin tails, and frost that creeps in from the rim.
    blown = smooth(0.62, 0.80, at(60, 5, 4, 0.30, 1.0)) * smooth(0.30, 0.85, away)
    frost = smooth(0.90, 1.0, away + (at(15, 6) - 0.5) * 0.17)
    return mix(mix(colour, rgb(P.SNOW_LIT), blown * 0.55), rgb(P.CAP), frost * 0.85)


def ice(hazards):
    for cx, cy, r in of(hazards):
        across = np.arange(-r - 2, r + 2 + FINE, FINE, F)
        x, y = np.meshgrid(across, across)
        i = np.arange(x.size).reshape(x.shape)
        faces = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
        faces = faces[(np.hypot(x, y) <= r + 1).ravel()[faces].all(1)]
        points = np.stack(place(cx + x, cy + y, np.zeros_like(x)), -1).reshape(-1, 3)
        colour = to_linear(np.clip(painted(x, y, r), 0, 1)).reshape(-1, 3)
        kit.stand(kit.raw_mesh("lake-ice", points, faces, skins.lake(), colour), (0, 0, 0), index=GROUND)


def fished(hazards):
    """A hole somebody cut, slush and chips round it, and the small flag that
    tells of a bite, its foot frozen in beside the hole."""
    r = np.random.default_rng(57)
    for cx, cy, radius in of(hazards):
        hx, hy = cx + HOLE[0] * radius, cy + HOLE[1] * radius
        s = kit.Shape("fished")
        ax, ay, _ = place(hx, hy)
        flat = lambda wide, z, n=30: [(ax + wide * (1 + 0.05 * math.sin(3 * a + 1)) * math.cos(a), ay + wide * math.sin(a), z) for a in [k * math.tau / n for k in range(n)]]
        s.use(skins.snow()).add(flat(0.125, 0.004), [tuple(range(30))])
        s.use(skins.skin(P.WATER_EDGE, rough=0.4, worn=0, mottle=0.02)).add(flat(0.092, 0.006), [tuple(range(30))])
        s.use(skins.skin(P.WATER, rough=0.3, worn=0, mottle=0.02)).add([(x, y - 0.014, 0.008) for x, y, _ in flat(0.080, 0)], [tuple(range(30))])
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
        s = kit.Shape("fished-things")
        for _ in range(9):
            a, d, big = r.uniform(0, math.tau), r.uniform(0.13, 0.19), r.uniform(0.010, 0.024)
            s.use(skins.snow() if r.random() < 0.5 else skins.skin(P.GLACIER_LIT, worn=0)).ball((ax + d * math.cos(a), ay + d * math.sin(a), big * 0.5), big, (1.2, 1, 0.8), 1, 0.4)
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
        s = kit.Shape("flag")
        fx, fy = float(ax) + 0.15, float(ay) + 0.06
        s.use(skins.skin(P.WOOD_PALE, P.WOOD, wood="z", worn=0, crease=0.2)).tube([(fx, fy, -0.02), (fx + 0.01, fy, 0.27)], 0.011, 6)
        s.use(skins.skin(P.FLAG, worn=0, mottle=0.05, crease=0, glow=0.25)).sheet([[(fx + 0.012 + u * 0.13, fy - 0.012 * math.sin(u * 5), 0.268 - 0.036 * u - v * 0.085 * (1 - u * 0.92)) for u in (0, 0.33, 0.66, 1)] for v in (0, 1)])
        # A little thing: the pen's line would be wider than it is.
        kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
