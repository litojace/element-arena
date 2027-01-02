"""The Crystal Hollow: a cave of violet-gray stone under the Vale, one shaft
of daylight falling in from the west, teal, violet and amber crystals standing
out of its floor: the court of its stage (stone.py). The rock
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

import world_noise as wn
from canyon.walls import weathering
from standing import Place, earth, faces_of, lay_ground, pebbles

from .stone import AMBER, COPPER, DARK, DIM, DRIP, DRIP_DARK, GROUND_DIM, HEALED, LIGHT_OF, LIT, PALE, TEAL, VIOLET, Crystals, slate
from .views import PANEL

F = np.float32
BACK, ROOF = 15.6, 8.6                        # how far the back wall is, and the roof's near edge
HOLE = 1188                                   # where the roof lets the daylight in, across
POOL = PANEL.spot(1640, 10.6)                 # where the daylight lands
# The crystals near us: across, foot's row, how tall in units (backdrops/
# hollow.ts and scenery/paint/hollow.ts, which paints their light), its seed,
# its kind. Violet stands where no Echo does: those are violet themselves.
NEAR = ((738, 688, 318, 11, VIOLET), (943, 697, 155, 12, AMBER), (2844, 685, 288, 13, TEAL), (3040, 697, 350, 14, TEAL), (2707, 697, 115, 15, AMBER))
# By the wall, in the gaps between the Echoes: they would shine through one.
FAR = ((864, 60, 1, TEAL), (1386, 44, 2, VIOLET), (1872, 52, 3, AMBER), (2215, 76, 4, TEAL), (2592, 58, 5, AMBER))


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
        level = k.wide * 9 + k.mid * 1.2
        slabs = (np.floor(level) + smooth(0.60, 1.0, level % 1)) / 9  # worn edges, never a cut one
        side = smooth(2.6, 6.0, np.abs(k.x) * 9 / np.maximum(k.y, 1))
        return (slabs - 0.5) * 0.16 * smooth(5.5, 8.5, k.y) + (k.mid - 0.5) * 0.05 + (k.fine - 0.5) * 0.03 * smooth(10.5, 7.0, k.y) + 0.12 * side + 0.10 * smooth(12.5, BACK, k.y) * k.mid

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        step = np.abs((k.wide * 9 + k.mid * 1.2) % 1 - 0.5) * 2
        col = mix(DARK * 1.1, GROUND_DIM, smooth(0.32, 0.66, k.wide * 0.4 + k.mid * 0.6))
        col = mix(col, LIT, smooth(0.52, 0.75, k.mid) * 0.35)
        col = mix(col, DARK * 0.7, smooth(0.90, 0.99, step) * 0.6)
        crack = np.abs(k.wide * 0.55 + k.mid * 0.45 - 0.47)  # healed by crystal, as on the court
        col = mix(col, HEALED, smooth(0.0035, 0.0008, crack) * 0.75)
        return np.clip(col * (0.84 + 0.32 * k.fine[..., None]), 0, 1), np.ones_like(k.x)


GROUND = Floor()


def unshadowed(o, seen=True):
    o.visible_shadow = False
    o.visible_camera = seen
    return o


def beds(x, z):
    """How deep the grooves between the rock's beds, its shelves and its cracks
    cut into the wall: the canyon's own rock (canyon/walls.py), from inside."""
    return weathering(x, z * 1.15, 1)


def rock_wall(seen):
    """The back wall: the canyon's beds, standing out in slow buttresses."""
    x, z = np.meshgrid(np.linspace(-13, 13, 2600, dtype=F), np.linspace(-0.4, 3.6, 900, dtype=F))
    n = lambda across, tall, seed, octaves=4: wn.at(x / across, z / tall, 1.0, seed, octaves)
    cut = beds(x, z)
    buttress = np.abs(np.sin(x * 0.62 + n(3.0, 9.0, 31) * 5)) ** 0.7
    out = 0.75 * buttress + 0.5 * (n(1.6, 2.2, 32) - 0.5) + 0.12 * (n(0.3, 0.35, 33) - 0.5) - 0.25 * z
    y = BACK - 0.020 * x * x - out + cut * 1.7
    # Each bed has its own colour; what is cut deep lies dark.
    layer = wn.at(x * 0.05, z / 0.30 + (n(4.0, 6.0, 34) - 0.5) * 1.6, 1.0, 35, 3)
    col = mix(DARK, DIM, smooth(0.34, 0.60, layer * 0.8 + n(0.8, 0.5, 36) * 0.2))
    col = mix(col, LIT, smooth(0.56, 0.72, layer) * 0.75)
    # Copper in the rock, as in the court's hall; most of it behind the Echoes.
    behind = smooth(-2.7, -0.6, x) * (0.35 + 0.65 * smooth(8.6, 6.8, x))
    col = mix(col, COPPER * (0.72 + 0.42 * layer)[..., None], 0.88 * behind * smooth(0.18, 0.50, n(2.4, 1.3, 38) + 0.25 * behind))
    col = col * (1 - 0.62 * smooth(0.045, 0.16, cut))[..., None] * (0.88 + 0.24 * n(0.14, 0.10, 37, 3))[..., None]
    me = kit.raw_mesh("cave", np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    unshadowed(kit.stand(me, (0, 0, 0), index=GROUND_KIND), seen)


def lip(x):
    """How low the roof hangs over us at its near edge, in the picture's rows:
    it breaks off round the hole the daylight falls through."""
    unit = 1800 + np.asarray(x) * PANEL.focal / ROOF
    ragged = 26 * wn.at(np.atleast_2d(x) / 1.5, np.atleast_2d(x) * 0, 1.0, 41, 4)[0] + 12 * wn.at(np.atleast_2d(x) / 0.22, np.atleast_2d(x) * 0, 1.0, 42, 3)[0]
    return 34 + ragged - 170 * smooth(330, 190, np.abs(unit - HOLE))


def under(row):
    """How high a point of the roof's edge is that shows on this row."""
    return PANEL.eye + (PANEL.horizon - row) * ROOF / PANEL.focal


def roof(seen):
    """The roof's edge across the picture's top; all the dripstone hangs from it."""
    x, t = np.meshgrid(np.linspace(-7.5, 7.5, 2200, dtype=F), np.linspace(0, 1, 160, dtype=F))
    edge = under(lip(x[0]))[None]
    face = np.clip(t / 0.55, 0, 1)              # down its face, then in under it
    back = np.clip((t - 0.55) / 0.45, 0, 1)
    z = edge + 0.75 * (1 - face) ** 1.3 + 0.35 * back ** 1.5
    n = lambda across, tall, seed, octaves=4: wn.at(x / across, z / tall, 1.0, seed, octaves)
    y = ROOF - 0.28 * np.sin(face * math.pi / 2) * (1 - back) + 3.4 * back - 0.35 * (n(0.7, 0.5, 43) - 0.5) + 0.7 * beds(x, z + 5) * (1 - back)
    col = mix(DARK * 0.72, DIM * 0.86, smooth(0.35, 0.65, n(1.2, 0.16, 44)))
    col = col * (0.80 + 0.40 * n(0.12, 0.10, 45, 3))[..., None]
    me = kit.raw_mesh("roof", np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    unshadowed(kit.stand(me, (0, 0, 0), index=GROUND_KIND), seen)


def dripstone(s, x, y, top, long):
    """One stalactite, `long` below the roof it grows out of, ringed where it
    grew, its tip rounded."""
    wide = 0.030 + 0.105 * long
    ts = np.linspace(0, 1, 26)
    ring = lambda t: 1 + 0.075 * math.sin(t * long * 70 + x * 9)
    shape = [(max(0.006, wide * (0.75 * (1 - t) ** 5 + 0.80 * (1 - t) ** 0.85 + 0.03) * ring(t)), top - long * t) for t in ts]
    s.lathe([(wide * 2.3, top + 0.30), (wide * 2.0, top + 0.08), *shape], 16, (x, y, 0), wobble=0.04)


def stalactites(seen):
    """In families under the roof's edge, a long one with short ones by it."""
    r = np.random.default_rng(15)
    s = kit.Shape("stalactites", 15)
    s.use(kit.hue(DRIP, second=DRIP_DARK, mottle=0.25, grain=10, bump=0.6, worn=0.35))
    u = -40.0
    while u < 3660:
        for k in range(int(r.integers(2, 6))):
            at = u + float(r.uniform(-85, 85))
            long = float(r.uniform(0.28, 0.62)) if k == 0 else float(r.uniform(0.07, 0.24))
            x = (at - 1800) * ROOF / PANEL.focal
            if abs(at - HOLE) > 300 and abs(x) < 7.4:
                dripstone(s, x, ROOF + float(r.uniform(-0.05, 0.25)), under(float(lip(np.array([x, x]))[0])) + 0.02, long)
        u += float(r.uniform(150, 400))
    unshadowed(kit.stand(s.mesh(), (0, 0, 0), index=THING), seen)


def cluster(seed, tall, hue, at, many=9):
    """Crystals `tall` high growing out of a knuckle of rock, chips round them."""
    s = kit.Shape(f"knuckle{seed}", seed)
    size = tall / 0.42
    s.use(slate())
    for i in range(7):
        a = i * math.tau / 7 + s.rnd.uniform(-0.3, 0.3)
        d = 0.17 * size * s.rnd.uniform(0.6, 1.15)
        s.ball((d * math.cos(a), 0.6 * d * math.sin(a), 0), 0.075 * size * s.rnd.uniform(0.6, 1.1), (1.25, 1, 0.75), 3, 0.42)
    kit.stand(s.mesh(), at, index=THING)
    Crystals(f"cluster{seed}", seed).tuft(tall, hue, many).chips(tall, hue).stand_at(at)


def crystals(p, near):
    for u, row, tall, seed, hue in NEAR:
        away = PANEL.away_at(row)
        high = tall * away / PANEL.focal
        x, y, z = p.at(u, away)
        if near:
            cluster(seed, high, hue, (x, y, z - 0.02))
        lamps.light((x, y - 0.35, z + high * 0.55), 11 * high, LIGHT_OF[hue], 0.25)
        lamps.light((x, y + 0.45, z + high * 0.7), 9 * high, LIGHT_OF[hue], 0.25)
    for u, tall, seed, hue in FAR:
        away = 13.2
        x, y, z = p.at(u, away)
        if near:
            cluster(seed, tall * away / PANEL.focal * 1.25, hue, (x, y, z), 6)
        lamps.light((x, y - 0.4, z + 0.35), 7, LIGHT_OF[hue], 0.2)


def wall_light(p):
    """The great teal crystals light the wall behind the Echoes: violet and
    see-through, they read only against paler, cooler stone."""
    for u, power in ((2020, 230), (2440, 300), (2860, 280), (3260, 200)):
        x, _, z = p.at(u, BACK - 3.2)
        lamps.light((x, BACK - 3.2, z + 1.5), power, PALE, 0.9)


def rubble(p):
    for i, (u, row, k) in enumerate(((1190, 688, 0.17), (2322, 684, 0.15), (560, 740, 0.26), (3260, 735, 0.28), (2160, 812, 0.08), (430, 800, 0.2), (3420, 820, 0.22))):
        s = kit.Shape("cave-rock", i)
        s.use(slate()).ball((0, 0, 0.2), 1.0, (1.25, 1, 0.8), 4, 0.42)
        p.stand(lambda seed, s=s: s.mesh(), i, u, PANEL.away_at(row), k)
        p.meshes.clear()
    r = np.random.default_rng(19)
    pebbles(p, [(float(r.uniform(0, 3600)), float(r.uniform(5, 13.5))) for _ in range(260)])


def daylight():
    """What falls in through the hole in the roof."""
    lamp = bpy.data.lights.new("shaft", "SPOT")
    lamp.energy, lamp.color, lamp.spot_size, lamp.spot_blend, lamp.shadow_soft_size = 5200, kit.linear("#fff0d6")[:3], 0.40, 0.75, 0.10
    o = bpy.data.objects.new("shaft", lamp)
    from mathutils import Vector
    at = Vector((POOL[0] - 2.3, POOL[1] - 0.8, 8.0))
    o.location = at
    o.rotation_euler = (Vector((POOL[0], POOL[1], 0)) - at).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def build(near):
    p = Place(PANEL, GROUND)
    if near:
        lay_ground(PANEL, (2.8, 14.7), GROUND)
        rubble(p)
    rock_wall(not near)
    roof(not near)
    stalactites(not near)
    crystals(p, near)
    wall_light(p)
    daylight()
    model.sun(way=(0.80, 0.30, -0.52), energy=1.7, colour="#c9c2f0", angle=0.35)
    model.sky("#8a86c0", 0.42)


