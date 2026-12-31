"""Dozy Heights' ground: a stone afloat in the sea of cloud, sage turf over
violet rock that tapers to hanging points. It is said as the picture shows it
(across, row, half its width and depth there), so its edge falls where the
comic's own numbers put it (scenery/paint/heights-stones.ts)."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import bpy
import kit
import numpy as np
from heights import palette as P
from kinds import GROUND, LITTLE, THING
from kit import Shape, hue
from noise import mix, rgb, smooth, to_linear
from paved import stone as flagstone
from standing import earth
from terrain import grass

import world_noise as wn

# The trail map's rock seen near: greyer, or its shade turns to ink blue.
ROCK, ROCK_LIT = "#8d7f9c", "#b7a4b4"
ROUND = 360  # how many points its edge has


@dataclass(frozen=True)
class Stone:
    x: float
    row: float
    rx: float
    ry: float
    depth: float  # how far its rock hangs under the front edge, in the picture
    seed: int

    def seen(self, u, v):
        """The picture's place of a spot on it: u, v from -1 to 1 across and
        back to front."""
        return self.x + u * self.rx, self.row + v * self.ry

    def on(self, camera, u, v):
        unit, row = self.seen(np.asarray(u, float), np.asarray(v, float))
        away = camera.away_at(row)
        return (unit - 1800) / camera.focal * away, away

    def scale(self, camera, v):
        """How big one of the picture's units is there."""
        return camera.away_at(self.row + v * self.ry) / camera.focal

    def height(self, x, y):
        return 0.022 * (wn.at(x + self.seed, y, 0.8, self.seed, 3) - 0.5) + 0.010 * (wn.at(x, y, 0.16, self.seed + 1, 3) - 0.5)

    def rim(self, turn):
        """How far out its edge lies, 1 but for its own wandering."""
        c, s = np.cos(turn), np.sin(turn)
        return 1 + 0.035 * (wn.at(c * 3 + self.seed, s * 3, 1.0, self.seed + 2, 4) - 0.5) * 2


def turf(camera, stone):
    turn = np.linspace(0, math.tau, ROUND + 1)
    out = np.concatenate([np.linspace(0, 0.97, 90), [0.985, 1.0, 1.006]])[:, None]
    rim = stone.rim(turn)
    x, y = stone.on(camera, out * np.cos(turn) * rim, out * np.sin(turn) * rim)
    z = stone.height(x, y)
    front = stone.scale(camera, 1.0)
    z[-2:] -= np.array([[4.0], [14.0]]) * front  # it rolls over its lip
    n = wn.at(x, y, 0.9, stone.seed + 3, 4) * 0.6 + wn.at(x, y, 0.22, stone.seed + 4, 3) * 0.4
    col = mix(rgb(P.GRASS_LOW), rgb(P.GRASS), smooth(0.36, 0.52, n))
    col = mix(col, rgb(P.GRASS_LIT), smooth(0.52, 0.70, n) * 0.8)
    col = mix(col, rgb(P.MOSS), smooth(0.60, 0.74, wn.at(x, y, 0.5, stone.seed + 5, 3)) * 0.5)
    i = np.arange(out.shape[0] * len(turn)).reshape(out.shape[0], len(turn))
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me = kit.raw_mesh("turf", np.stack([x, y, z], -1).reshape(-1, 3), faces, earth(), to_linear(col.astype(np.float32)).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=GROUND)


def hang(name, seed, place, deep, rim=None, drop=0.004, taper=1.0, up=0.0):
    """Rock under a flat top: ledges, clefts, and points that hang at every
    depth, `deep` at the most. `place(u, v)` gives the world's (x, y) of a spot
    of the top (which lies at height `up`), `drop` under which it begins;
    `taper` narrows it faster."""
    turn = np.linspace(0, math.tau, ROUND + 1)[:-1]
    rim = np.ones(ROUND) if rim is None else rim
    c, s = np.cos(turn), np.sin(turn)
    noise = lambda size, k, *at: wn.at(*(np.broadcast_to(a, np.broadcast(*at).shape) for a in at), size, seed + k, 4) - 0.5
    long = 0.66 + 1.5 * noise(0.55, 20, c * 2.2 + 30, s * 2.2)  # how deep it hangs on each side
    long = np.clip(long, 0.35, 1.25)
    grid = []
    for t in np.linspace(0, 1, 30):
        down = t * deep * (long + (long.mean() - long) * t ** 3)  # the sides end in one point
        cleft = 0.10 * noise(0.16, 21, c * 2.2 + 60, s * 2.2 + t * 0.3) + 0.05 * noise(0.3, 22, c * 2 + 90, s * 2 + 3 * t)
        ledge = 0.022 * math.sin(t * 26 + 2)
        k = rim * np.clip(0.985 * (1 - t ** 1.5) ** (0.72 * taper) + (cleft + ledge) * min(1, 6 * t) * (1 - t), 0.0, 1.0)
        x, y = place(k * c, k * s)
        grid.append([(float(a), float(b), float(-drop - d)) for a, b, d in zip(x, y, down)])
    m = Shape(name, seed).use(hue(ROCK, second=ROCK_LIT, strata=(P.ROCK_DEEP, 7), mottle=0.20, grain=9, bump=0.5, worn=0.35, vary=0.02))
    m.sheet([ring[::-1] + ring[-1:] for ring in grid], smooth=False)
    kit.stand(m.mesh(), (0, 0, up), index=THING)


def rock(camera, stone):
    rim = stone.rim(np.linspace(0, math.tau, ROUND + 1)[:-1])
    hang("stone-rock", stone.seed, lambda u, v: stone.on(camera, u, v), stone.depth * stone.scale(camera, 1.0), rim)


def cloud_light(strong=0.55, colour="#f2c4c8"):
    """What the sea of cloud throws back up, under every ledge."""
    light = bpy.data.lights.new("cloud-light", "SUN")
    light.energy, light.color, light.angle = strong, kit.linear(colour)[:3], 1.6
    o = bpy.data.objects.new("cloud-light", light)
    o.rotation_euler = (math.radians(152), 0, 0)
    bpy.context.scene.collection.objects.link(o)


def fringe(camera, stone, tall=11.0):
    """Grass that hangs over the front lip, blades and a root here and there."""
    r = np.random.default_rng(stone.seed + 7)
    s = Shape("fringe", stone.seed)
    tones = [hue(c, worn=0, mottle=0.1, vary=0.03) for c in (P.GRASS_LOW, P.GRASS, P.GRASS_LIT)]
    q = stone.scale(camera, 1.0)
    for a in np.sort(r.uniform(-0.03, math.pi + 0.03, int(stone.rx * 1.5))):
        k = float(stone.rim(np.array([a]))[0]) * 1.004
        x, y = (float(p) for p in stone.on(camera, k * math.cos(a), k * math.sin(a)))
        h, w, lean = tall * q * r.uniform(0.6, 1.9), 3.0 * q, r.uniform(-4, 4) * q
        s.use(tones[int(r.integers(3))]).add([(x - w, y, 0.0), (x + w, y, 0.0), (x + w * 0.5 + lean, y - 2 * q, -h * 0.6), (x - w * 0.5 + lean, y - 2 * q, -h * 0.6), (x + 1.4 * lean, y - q, -h)], [(1, 0, 3, 2), (2, 3, 4)])
    root = hue("#6b4a5c", second="#4a3552", worn=0.2, vary=0.02)
    for a in r.uniform(0.35, math.pi - 0.35, max(3, round(stone.rx / 90))):
        k = float(stone.rim(np.array([a]))[0]) * 1.006
        x, y = (float(p) for p in stone.on(camera, k * math.cos(a), k * math.sin(a)))
        long, sway = stone.depth * q * r.uniform(0.10, 0.30), r.uniform(-1, 1)
        path = [(x + sway * 0.30 * long * math.sin(4.2 * t), y - 3 * q + 0.10 * long * t, 0.004 - long * t) for t in np.linspace(0, 1, 8)]
        s.use(root).tube(path, [3.0 * q * (1 - 0.8 * i / 7) for i in range(8)], 6)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def _within(r, many, inner=0.995):
    a, d = r.uniform(0, math.tau, many), np.sqrt(r.random(many)) * inner
    return np.cos(a) * d, np.sin(a) * d


def meadow(camera, stone, many, tall=0.050, keep=lambda u, v: np.ones_like(u, bool)):
    """Short grass in clumps, and pale flowers; none where `keep` says no."""
    r = np.random.default_rng(stone.seed + 8)
    u, v = _within(r, many)
    x, y = stone.on(camera, u, v)
    clump = wn.at(x, y, 0.55, stone.seed + 9, 3)
    ok = keep(u, v) & (r.random(many) < smooth(0.36, 0.60, clump) + 0.12)
    x, y, clump = x[ok], y[ok], clump[ok]
    tint = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.40, 0.70, clump + 0.25 * (r.random(len(x)) - 0.5))[None])
    grass("turf-grass", np.stack([x, y], -1), stone.height(x, y), tall * (0.55 + 0.9 * clump) * r.uniform(0.7, 1.35, len(x)), to_linear(tint[0].astype(np.float32)), stone.seed)
    s = Shape("turf-flowers", stone.seed)
    petals = [hue(c, worn=0, vary=0.02) for c in P.BLOSSOM]
    u, v = _within(r, 90, 0.93)
    for a, b in zip(u[keep(u, v)], v[keep(u, v)]):
        px, py = (float(p) for p in stone.on(camera, a, b))
        s.use(petals[int(r.integers(3))])
        for _ in range(int(r.integers(1, 4))):
            q = 0.0085 * r.uniform(0.8, 1.3)
            at = px + r.uniform(-0.05, 0.05), py + r.uniform(-0.05, 0.05), tall * r.uniform(0.5, 0.95)
            for i in range(5):
                t = i * math.tau / 5
                s.ball((at[0] + q * math.cos(t), at[1], at[2] + q * math.sin(t)), q * 0.75, (1, 0.6, 1), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def flags(camera, stone, way, wide, seed):
    """Pale flagstones two abreast along `way` (u, v of the stone); returns
    how to keep grass off them."""
    r = np.random.default_rng(seed)
    pts = np.array([[float(p) for p in stone.on(camera, u, v)] for u, v in way])
    steps = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pts, axis=0).T))])
    at = lambda d: np.array([np.interp(d, steps, pts[:, i]) for i in (0, 1)])
    s = Shape("flags", seed)
    tones = [hue(c, second=P.MARBLE_LIT, mottle=0.2, grain=14, worn=0.4, vary=0.03) for c in P.FLAGS]
    d, laid = 0.0, []
    while d < steps[-1]:
        long = wide * r.uniform(0.42, 0.62)
        here, ahead = at(d), at(min(d + 0.05, steps[-1] + 0.05))
        way_on = ahead - here
        way_on = way_on / max(1e-6, np.hypot(*way_on)) if np.hypot(*way_on) > 1e-6 else np.array([1.0, 0.0])
        across = np.array([-way_on[1], way_on[0]])
        for side in (-1, 1):
            mid = here + across * side * wide * 0.27 + r.uniform(-0.03, 0.03, 2) * wide
            a = np.linspace(0, math.tau, 9)[:-1] + r.uniform(0, 0.7)
            size = r.uniform(0.86, 1.12, 8)
            ring = [mid + way_on * long * 0.46 * k * math.cos(t) + across * wide * 0.25 * k * math.sin(t) for t, k in zip(a, size)]
            s.use(tones[int(r.integers(4))])
            flagstone(s, ring, 0.020 + r.uniform(-0.003, 0.004), 0.05, 0.010)
            laid.append(mid)
        d += long
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    laid = np.array(laid)

    def clear(u, v):
        x, y = stone.on(camera, u, v)
        return np.min(np.hypot(x[..., None] - laid[:, 0], y[..., None] - laid[:, 1]), -1) > wide * 0.30

    return clear


def lay(camera, stone):
    turf(camera, stone)
    rock(camera, stone)
    fringe(camera, stone)
