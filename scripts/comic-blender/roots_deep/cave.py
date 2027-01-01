"""The round hole in the earth: its wall with stones and amber in it, its
trodden floor and the Coliseum's slabs overhead."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from kit import Shape, hue
from noise import mix, rgb, smooth, to_linear
from roots import palette as P

import world_noise as wn
from standing import earth, faces_of

from .matter import gem, overhead, pebble
from .views import PANEL, ROOF, lying

F = np.float32
MIDDLE, SIDES = 589.5, 661.5        # the row of the wall's foot (roots-frame.ts HALL.foot)


def foot(unit):
    """The row where the wall meets the floor."""
    out = np.minimum(1, np.abs(np.asarray(unit, float) - 1800) / 1800)
    return SIDES + (MIDDLE - SIDES) * np.sqrt(1 - out ** 2)


def away(unit):
    return PANEL.away_at(foot(unit))


def on_wall(unit, row, before=0.0):
    """The place in the land where the wall shows here; `before` it."""
    d = float(away(unit)) - before
    x, y = PANEL.spot(unit, d)
    return x, y, PANEL.eye - (row - PANEL.horizon) * d / PANEL.focal


def faces_us(unit):
    """Which way a thing set against the wall is turned."""
    (x0, y0, _), (x1, y1, _) = on_wall(unit - 60, 500), on_wall(unit + 60, 500)
    return math.atan2(y1 - y0, x1 - x0)


@dataclass(frozen=True)
class Hole:
    """Dug into the wall: its middle, half its size, how deep it goes."""
    unit: float
    row: float
    wide: float
    high: float
    deep: float = 1.5
    square: bool = False    # upright sides under its round top, for a doorway

    def off(self, unit, row):
        """How far from its middle a place of the picture lies: 1 at its rim."""
        across, down = np.abs(unit - self.unit) / self.wide, (row - self.row) / self.high
        round_ = np.hypot(across, down)
        return np.where(down > 0, np.maximum(across, down), round_) if self.square else round_


DARK, DIM, PALE = rgb("#4d3d35"), rgb("#7c6653"), rgb("#ab8f70")


def packed(x, z, seed, pale=1.0):
    """Packed earth at places across (x) and up (z): how deep it is cut and its
    colour. Beds lie level, clods break out of them, a few fine cracks."""
    x, z = np.broadcast_arrays(x, z)
    n = lambda across, tall, k, octaves=4: wn.at(x / across + seed % 17, z / tall + seed % 13, 1.0, k, octaves)
    bed = n(3.2, 0.34, 521)
    ledge = 1 - smooth(0.0, 0.16, np.abs(n(2.6, 0.30, 522) * 2 - 1))        # the gap between two beds
    clod = 1 - smooth(0.0, 0.20, np.abs(n(0.34, 0.24, 523) * 2 - 1))
    lump, grit = n(1.5, 0.9, 524), n(0.07, 0.05, 525, 3)
    cut = 0.16 * ledge * smooth(0.35, 0.6, lump) + 0.07 * clod * smooth(0.45, 0.7, n(0.9, 0.7, 526)) + 0.34 * (0.5 - lump) + 0.035 * (0.5 - grit)
    col = mix(DARK, DIM, smooth(0.30, 0.56, bed * 0.7 + lump * 0.3))
    col = mix(col, PALE, smooth(0.52, 0.76, bed * 0.6 + n(0.5, 0.3, 527) * 0.4) * 0.75 * pale)
    col = mix(col, DARK * 0.78, np.maximum(ledge * smooth(0.35, 0.6, lump) * 0.50, clod * smooth(0.45, 0.7, n(0.9, 0.7, 526)) * 0.36))
    return cut, np.clip(col * (0.88 + 0.24 * grit[..., None]), 0, 1)


def sheet(name, x, y, z, colour, index):
    me = kit.raw_mesh(name, np.stack([x, y, z], -1).reshape(-1, 3).astype(F), faces_of(x.shape), earth(), to_linear(colour).reshape(-1, 3).astype(F))
    return kit.stand(me, (0, 0, 0), index=index)


def wall(holes=(), seed=61, top=ROOF + 0.12, dim=1.0):
    """Packed earth, seen from inside; pushed back where a hole goes in."""
    units, rows = np.arange(-140, 3741, 2.5, F), 420
    z = np.broadcast_to(-0.12 + (top + 0.12) * np.linspace(0, 1, rows, dtype=F)[:, None], (rows, len(units)))
    d = np.broadcast_to(away(units).astype(F)[None], z.shape)
    cut, colour = packed((units - 1800)[None] / PANEL.focal * d, z, seed)
    back = d + cut
    seen = PANEL.horizon + PANEL.focal * (PANEL.eye - z) / d
    for h in holes:
        off = h.off(units[None], seen)
        inside = smooth(1.08, 0.90, off - cut * 0.3)
        back = back + h.deep * inside
        colour = mix(colour, DARK * 0.55, inside * 0.8)
        x0, y0 = PANEL.spot(h.unit, float(away(h.unit)) + h.deep * 0.72)
        r = float(away(h.unit)) / PANEL.focal
        dark = Shape("in-the-dark").use(hue("#1a1218", worn=0, mottle=0.05, vary=0))
        dark.box((x0, y0, PANEL.eye - (h.row - PANEL.horizon) * r), (h.wide * r * 2.2, 0.02, h.high * r * 2.2), 0.001)
        kit.stand(dark.mesh(), (0, 0, 0), index=GROUND)
    sheet("round-wall", (units - 1800)[None] / PANEL.focal * back, back, z, colour * dim, THING)


def heave(x, y):
    """How the trodden floor rolls: next to nothing, a little more at the wall."""
    return 0.012 * np.sin(np.asarray(x) * 2.1 + 0.7) * np.cos(np.asarray(y) * 1.7) + 0.008 * np.sin(np.asarray(x) * 5.3 + np.asarray(y) * 3.1)


TRODDEN = rgb("#93795f")


@dataclass(frozen=True)
class Trodden:
    """Where feet went most: its middle, how far it reaches across and away,
    how much paler."""
    x: float
    y: float
    wide: float
    deep: float
    pale: float

    def light(self, x, y):
        return 1 + self.pale * np.exp(-(((x - self.x) / self.wide) ** 2) - ((y - self.y) / self.deep) ** 2)


def floor(seed=71, most=None):
    """Trodden earth: pale where feet go, darker and looser toward the wall;
    palest at `most`, if given."""
    x, y = np.meshgrid(np.arange(-8, 8.01, 0.02, F), np.geomspace(4.2, 17, 700, dtype=F))
    n = lambda size, k, octaves=4: wn.at(x + seed % 11, y * 0.8 + seed % 7, size, k, octaves)
    wide, mid, grit = n(1.5, 531), n(0.34, 532), n(0.06, 533, 3)
    scuffed = 1 - smooth(0.0, 0.14, np.abs(n(0.42, 534) * 2 - 1))
    z = heave(x, y) + (wide - 0.5) * 0.030 + (mid - 0.5) * 0.030 + (grit - 0.5) * 0.012 - scuffed * 0.006
    col = mix(DIM * 0.94, TRODDEN, smooth(0.34, 0.62, wide * 0.6 + mid * 0.4))
    col = mix(col, PALE, smooth(0.56, 0.78, mid) * 0.35)
    col = mix(col, DARK, scuffed * 0.22) * (0.90 + 0.20 * grit[..., None])
    if most:
        col = col * most.light(x, y)[..., None]
    sheet("deep-floor", x, y, z, np.clip(col, 0, 1), GROUND)
    crumbs(seed)


def crumbs(seed, many=120):
    s = Shape("floor-crumbs", seed)
    r = s.rnd
    clod = kit.painted("clod", "#8a6f58", second="#6a5444", mottle=0.2, worn=0.1, vary=0)
    for i in range(many):
        unit = r.uniform(-40, 3640)
        x, y, _ = lying(unit, float(foot(unit)) + 8 + r.random() ** 1.3 * (892 - float(foot(unit))))
        q = r.uniform(0.007, 0.022)
        s.use(pebble(i) if i % 3 == 0 else clod).ball((x, y, float(heave(x, y)) + q * 0.2), q, (1.3, 1, 0.7), 1, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def seams(stones, ambers, seed=77, holes=()):
    """What is bedded in the wall, never in the air of its `holes`. Each seam:
    how high up the wall (0 to 1), from where to where across, how many."""
    s = Shape("bedded", seed)
    r = s.rnd
    for beds, gems in ((stones, False), (ambers, True)):
        for high, from_, to, many in beds:
            for i in range(many):
                unit = 3600 * (from_ + (to - from_) * (i + r.random() * 0.9) / many)
                size = (8 + r.random() * 12 if gems else 6 + r.random() ** 2 * 22) * float(away(unit)) / PANEL.focal
                x, y, _ = on_wall(unit, 500, 0.02)
                z = ROOF * (high + (r.random() - 0.5) * 0.07)
                row = PANEL.horizon + PANEL.focal * (PANEL.eye - z) / float(away(unit))
                if any(h.off(unit, row) < 1.25 for h in holes):
                    continue
                s.use(gem() if gems else pebble(i)).ball((x, y, z), size, (1.25, 0.9, 0.85), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ceiling(gone=lambda x, y: False, seed=841):
    """Slabs in rows, their edges toward us; some have come away."""
    s = Shape("overhead", seed)
    r = s.rnd
    y, j = 3.4, 0
    while y < 17:
        deep = 1.05
        x = -9.0 + (0.5 if j % 2 else 0.0) * 1.35
        while x < 9:
            wide = r.uniform(1.15, 1.5)
            middle = (x + wide / 2, y + deep / 2)
            up = ROOF + r.uniform(-0.010, 0.022)
            if not gone(*middle):
                if r.random() < 0.05:
                    up += 0.30                                    # its face has broken off
                s.use(overhead(r.randrange(3))).box((*middle, up + 0.25), (wide - 0.03, deep - 0.03, 0.50), 0.020)
            x += wide
        y, j = y + deep, j + 1
    s.use(kit.painted("over-the-slabs", P.EARTH_DARK, mottle=0.2, worn=0, vary=0)).box((0, 10, ROOF + 1.9), (22, 18, 0.1), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
