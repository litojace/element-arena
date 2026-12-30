"""The Crystal Hollow: a cave in the red rock under the Vale, one shaft of
daylight falling in from the west, amber standing out of its floor. The rock
lets the light through (it throws no shadow on what is in it), so the dim of
the cave is set by its lights alone."""
import math

import trailkit  # noqa: F401
import bpy
import kit
import lamps
import model
import numpy as np
from kinds import GROUND as GROUND_KIND
from kinds import THING
from noise import mix, rgb, smooth, to_linear
from vale.props import amber_glass, ambers, red_rock

import world_noise as wn
from standing import Place, earth, faces_of, lay_ground, pebbles

from .views import PANEL

F = np.float32
BACK, HIGH, FRONT = 15.6, 2.75, 5.0           # how far the back wall is, how high the roof, how near it comes
DARK, DIM, LIT = rgb("#5a3338"), rgb("#94574a"), rgb("#c98a62")
POOL = PANEL.spot(1640, 10.6)                 # where the daylight lands
# The amber near us: across, foot's row, how tall in units (backdrops/hollow.ts).
NEAR = ((738, 688, 318, 11), (943, 697, 155, 12), (2844, 685, 288, 13), (3040, 697, 350, 14), (2707, 697, 115, 15))
FAR = ((864, 60, 1), (1386, 44, 2), (1872, 52, 3), (2106, 76, 4), (2538, 58, 5))


class Floor:
    """Uneven rock in worn slabs, a little sand between."""

    def Lie(self, x, y):  # noqa: N802 (a ground's noise goes by this name)
        x, y = np.asarray(x, F), np.asarray(y, F)
        n = lambda size, k, octaves=4: wn.at(x, y, size, k, octaves)
        lie = lambda: None
        lie.x, lie.y, lie.wide, lie.mid, lie.fine = x, y, n(2.6, 7), n(0.8, 8), n(0.16, 9, 3)
        lie.gap = np.full_like(x, -1.0)
        return lie

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        slabs = np.floor(k.wide * 9 + k.mid * 1.2) / 9
        side = smooth(2.6, 6.0, np.abs(k.x) * 9 / np.maximum(k.y, 1))
        return (slabs - 0.5) * 0.16 * smooth(5.5, 8.5, k.y) + (k.mid - 0.5) * 0.05 + (k.fine - 0.5) * 0.03 + 0.25 * side + 0.35 * smooth(12.5, BACK, k.y) * k.mid

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        step = np.abs((k.wide * 9 + k.mid * 1.2) % 1 - 0.5) * 2
        col = mix(DARK * 1.1, DIM * 1.12, smooth(0.32, 0.66, k.wide * 0.4 + k.mid * 0.6))
        col = mix(col, LIT, smooth(0.52, 0.75, k.mid) * 0.35)
        col = mix(col, DARK * 0.7, smooth(0.90, 0.99, step) * 0.6)
        return np.clip(col * (0.84 + 0.32 * k.fine[..., None]), 0, 1), np.ones_like(k.x)


GROUND = Floor()


def unshadowed(o, seen=True):
    o.visible_shadow = False
    o.visible_camera = seen
    return o


def rock_wall(seen):
    """The back wall and the roof it bends over into, in folds and ledges."""
    x, t = np.meshgrid(np.linspace(-13, 13, 1500, dtype=F), np.linspace(0, 1, 700, dtype=F))
    around = BACK - 0.020 * x * x
    up = np.clip(t / 0.52, 0, 1)
    over = np.clip((t - 0.52) / 0.48, 0, 1)
    bend = np.sin(over * math.pi / 2)
    y = around - bend * (around - FRONT) - 0.35 * up ** 3
    z = -0.4 + up * (HIGH - 0.1) + 0.55 * np.sin(over * math.pi * 0.5) + 0.0
    n = lambda size, k, octaves=5: wn.at(x, z * 1.0 + y * 0.9, size, k, octaves)
    fold, mid, fine = wn.at(x, t * 1.6, 2.1, 31, 4), n(0.75, 32), n(0.17, 33, 3)
    ledge = wn.at(x * 0.25, z * 1.7 + fold * 1.1 + y * 0.4, 0.42, 34, 4)
    curtain = 1 - np.abs(2 * wn.at(x, z * 0.22 + y * 0.3, 1.25, 35, 3) - 1)  # rock hanging in folds
    out = (fold - 0.5) * 2.4 + (curtain - 0.6) * 1.5 + (ledge - 0.5) * 0.45 + (mid - 0.5) * 0.45 + (fine - 0.5) * 0.09
    y, z = y - out * (1 - 0.6 * bend), z - out * 0.42 * bend
    col = mix(DARK, DIM, smooth(0.36, 0.62, ledge * 0.6 + mid * 0.4))
    col = mix(col, LIT, smooth(0.55, 0.72, ledge) * 0.35 + smooth(0.75, 1.0, curtain) * 0.30)
    col = col * (0.82 + 0.36 * fine[..., None])
    me = kit.raw_mesh("cave", np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    unshadowed(kit.stand(me, (0, 0, 0), index=GROUND_KIND), seen)


def stalactites(seen):
    """Dripped down from the roof, in two rows, none under the hole in it."""
    r = np.random.default_rng(15)
    s = kit.Shape("stalactites", 15)
    for row, (away, step, most) in enumerate(((13.0, 105, 0.75), (9.6, 230, 0.85))):
        u = float(r.uniform(-60, 60))
        while u < 3660:
            long = 0.20 + float(r.random()) ** 2 * most
            if abs(u - 1188) > 250:
                a = away + float(r.uniform(-0.5, 0.5))
                x, y = PANEL.spot(u, a)
                top = PANEL.eye + PANEL.horizon * a / PANEL.focal + 0.35
                foot = top - 0.45 - long
                wide = 0.055 + 0.085 * long
                s.use(kit.hue("#7c4a4b", second="#553238", mottle=0.25, grain=10, bump=0.6, worn=0.25))
                ts = np.linspace(0, 1, 15)
                s.lathe([(max(0.004, wide * ((1 - t) ** 3 * 3.4 + 0.34 * (1 - t) ** 1.2 + 0.16 * (1 - t ** 4)) * (1 + 0.10 * math.sin(t * 21 + u))), top + (foot - top) * t) for t in ts], 14, (x, y, 0), wobble=0.05)
            u += step * float(r.uniform(0.55, 1.45))
    unshadowed(kit.stand(s.mesh(), (0, 0, 0), index=THING), seen)


def cluster(seed, tall, many=9):
    """Amber `tall` high growing out of a knuckle of rock, chips round it."""
    s = kit.Shape(f"cluster{seed}", seed)
    size = tall / 0.42
    s.use(red_rock())
    for i in range(7):
        a = i * math.tau / 7 + s.rnd.uniform(-0.3, 0.3)
        d = 0.17 * size * s.rnd.uniform(0.6, 1.15)
        s.ball((d * math.cos(a), 0.6 * d * math.sin(a), 0), 0.075 * size * s.rnd.uniform(0.6, 1.1), (1.25, 1, 0.75), 3, 0.42)
    ambers(s, size=size, count=many)
    s.use(amber_glass())
    for _ in range(12):
        a, d = s.rnd.uniform(math.pi, math.tau), size * s.rnd.uniform(0.18, 0.36)
        s.crystal((d * math.cos(a), 0.6 * d * math.sin(a), 0), 0.012 * size + 0.006, 0.06 * size * s.rnd.uniform(0.5, 1.2), (s.rnd.uniform(-0.9, 0.9), s.rnd.uniform(-0.9, 0.9), 0))
    return s.mesh()


def crystals(p, near):
    for u, row, tall, seed in NEAR:
        away = PANEL.away_at(row)
        high = tall * away / PANEL.focal
        x, y, z = p.at(u, away)
        if near:
            kit.stand(cluster(seed, high), (x, y, z - 0.02), index=THING)
        lamps.light((x, y - 0.35, z + high * 0.55), 26 * high, "#ffa93e", 0.25)
        lamps.light((x, y + 0.45, z + high * 0.7), 20 * high, "#ff9a35", 0.25)
    for u, tall, seed in FAR:
        away = 13.4
        x, y, z = p.at(u, away)
        if not near:
            kit.stand(cluster(seed, tall * away / PANEL.focal * 1.25, 6), (x, y, z), index=THING)
        lamps.light((x, y - 0.4, z + 0.35), 7, "#ffa93e", 0.2)


def rubble(p):
    for i, (u, row, k) in enumerate(((1190, 688, 0.17), (2322, 684, 0.15), (560, 740, 0.26), (3260, 735, 0.28), (2160, 812, 0.08), (430, 800, 0.2), (3420, 820, 0.22))):
        s = kit.Shape("cave-rock", i)
        s.use(red_rock()).ball((0, 0, 0.2), 1.0, (1.25, 1, 0.8), 4, 0.42)
        p.stand(lambda seed, s=s: s.mesh(), i, u, PANEL.away_at(row), k)
        p.meshes.clear()
    r = np.random.default_rng(19)
    pebbles(p, [(float(r.uniform(0, 3600)), float(r.uniform(5, 13.5))) for _ in range(260)])


def daylight():
    """What falls in through the hole in the roof."""
    lamp = bpy.data.lights.new("shaft", "SPOT")
    lamp.energy, lamp.color, lamp.spot_size, lamp.spot_blend, lamp.shadow_soft_size = 5200, kit.linear("#ffe6b8")[:3], 0.40, 0.75, 0.10
    o = bpy.data.objects.new("shaft", lamp)
    from mathutils import Vector
    at = Vector((POOL[0] - 2.3, POOL[1] - 0.8, 8.0))
    o.location = at
    o.rotation_euler = (Vector((POOL[0], POOL[1], 0)) - at).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def build(near):
    p = Place(PANEL, GROUND)
    if near:
        lay_ground(PANEL, (3.6, 14.6), GROUND)
        rubble(p)
    rock_wall(not near)
    stalactites(not near)
    crystals(p, near)
    daylight()
    model.sun(way=(0.80, 0.30, -0.52), energy=1.7, colour="#f0bba0", angle=0.35)
    model.sky("#9a78a4", 0.42)


