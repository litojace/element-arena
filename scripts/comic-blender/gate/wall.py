"""The Coliseum's outer wall before the great gate: single stones, buttresses,
the ram's two gilt horns beside the arch and its teal cloth, capstones fallen
here and there and grass in their place, its deep arch open right through;
before it Sir Prickle's mailbox and the ring of old stones the knock is done
in."""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import GRASS, LITTLE, THING
from vale import palette as P
from vale import props

from arena import ring
from standing import Place, lay_ground, pebbles, sow
from stonework import any_stone, coping, courses, mortar, trim, voussoirs, weathered

from .ground import FOREGROUND, GROUND
from .plan import ARCH_X, BAND, BUTTRESSES, DEEP, HALF, RING, SPRING, TOP, WALL, across, up
from .views import PANEL

WEST, EAST = -10.6, 10.6
# Where capstones have fallen from the wall: from where to where.
FALLEN = ((-8.3, -6.9), (-3.7, -3.0), (5.3, 6.6), (8.8, 9.5))
HORN = 0.60          # the great horns, from heart to rim


def opening(z):
    """What the arch and its ring leave open of the wall at a height."""
    r = HALF + BAND * 0.94
    half = r if z < SPRING else math.sqrt(max(0.0, r * r - (z - SPRING) ** 2))
    return (ARCH_X - half, ARCH_X + half) if half > 0 else None


def older_below(x, z):
    return 0.14 + 0.45 * max(0.0, 1 - z / 0.8)


def build_wall():
    s = kit.Shape("gate-wall", 61)
    # the mortar behind the stones, the arch cut out of it
    s.use(mortar())
    steps = np.linspace(0, TOP, 40)
    for z0, z1 in zip(steps, steps[1:]):
        a, b = opening((z0 + z1) / 2) or (ARCH_X, ARCH_X)
        for u, v in ((WEST, a), (b, EAST)):
            s.sheet([[(u, WALL, z0), (v, WALL, z0)], [(u, WALL, z1), (v, WALL, z1)]], smooth=False)
    courses(s, WEST, EAST, 0.0, TOP - 0.10, WALL, cut=opening, old=older_below)
    for x in BUTTRESSES:
        n = 10
        high = (TOP - 0.10) / n
        for j in range(n):
            wide = 0.52 + 0.12 * (1 - j / n)
            k = 0.5 + 0.14 * (j % 2 * 2 - 1)
            left = wide * k
            for u, w in ((-wide / 2 + left / 2, left), (wide / 2 - (wide - left) / 2, wide - left)):
                s.use(any_stone(s, 0.15 if j > 2 else 0.5)).box((x + u, WALL - 0.12, (j + 0.5) * high), (w - 0.016, 0.42 + 0.10 * (1 - j / n), high - 0.016), 0.024)
        s.use(trim()).box((x, WALL - 0.10, TOP - 0.06), (0.62, 0.50, 0.09), 0.02)
    cut = opening(TOP + 0.05)
    stops = [WEST, *(v for span in sorted((*FALLEN, (cut[0] + 0.02, cut[1] - 0.02))) for v in span), EAST]
    for a, b in zip(stops[::2], stops[1::2], strict=True):
        coping(s, a, b, TOP - 0.02, WALL, tall=0.20)
    kx, ky, kz = voussoirs(s, ARCH_X, SPRING, HALF, WALL, BAND, deep=DEEP)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    drop = kit.Shape("keystone", 1)
    drop.use(kit.painted("keystone-amber", P.AMBER, second="#ff8f1f", rough=0.18, glow=0.5, mottle=0.2, worn=0.4)).ball((kx, ky, kz), 0.095, (0.75, 0.45, 1.15), 4)
    drop.use(kit.painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).tube([(kx + 0.088 * math.cos(t), ky - 0.01, kz + 0.128 * math.sin(t)) for t in np.linspace(0, math.tau, 25)], 0.013, 6)
    kit.stand(drop.mesh(), (0, 0, 0), index=THING)


def horns():
    """On the two buttresses beside the arch, for over it is no room."""
    s = kit.Shape("gate-horns", 5)
    for x, side in zip(BUTTRESSES[2:4], (-1, 1)):
        ring.horn(s, x + side * 0.06, WALL - 0.42, TOP - 0.34, HORN, side)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cloths():
    s = kit.Shape("gate-cloths", 6)
    for unit in (1395, 2890):
        ring.banner(s, across(unit), WALL - 0.12, up(190), 0.56, 1.35)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def overgrown():
    """Grass and loose stones where the capstones were."""
    r = np.random.default_rng(66)
    s = kit.Shape("gate-rubble", 8)
    for a, b in FALLEN:
        for k in range(int((b - a) * 6)):
            x = float(r.uniform(a + 0.1, b - 0.1))
            kit.stand(ring.tuft(k % 4), (x, WALL + 0.02, TOP - 0.11), float(r.uniform(0.8, 1.3)), float(r.uniform(0, 6)), GRASS)
        for _ in range(3):
            x, q = float(r.uniform(a + 0.15, b - 0.15)), float(r.uniform(0.10, 0.17))
            s.use(any_stone(s, 0.5)).box((x, WALL + 0.10, TOP - 0.11 + q * 0.45), (q * 1.7, q * 1.3, q), 0.02, [float(v) for v in r.uniform(-0.3, 0.3, 3)])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def sill():
    s = kit.Shape("sill", 7)
    for deep, wide, z in ((0.42, HALF * 2 + 0.75, -0.005), (0.20, HALF * 2 + 0.45, 0.055)):
        n = 6
        for i in range(n):
            s.use(trim() if i % 2 else weathered()).box((ARCH_X + ((i + 0.5) / n - 0.5) * wide, WALL - deep / 2 + 0.25, z), (wide / n - 0.014, deep + 0.5, 0.07), 0.016)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def mailbox(seed=9):
    """Sir Prickle's mailbox on its post, stuffed with letters to its lid."""
    s = kit.Shape("mailbox", seed)
    r = s.rnd
    s.use(props.wood()).box((0, 0, 0.14), (0.055, 0.055, 0.42), 0.008)
    s.use(props.wood(1)).box((0, 0, 0.345), (0.20, 0.17, 0.025), 0.006)
    s.use(props.wood(2))
    for sg in (-1, 1):
        s.tube([(sg * 0.02, 0, 0.24), (sg * 0.085, 0, 0.335)], 0.014, 6)
    blue = kit.hue("#4a66a4", second="#38508a", rough=0.6, worn=0.35, mottle=0.12)
    s.use(blue).box((0, 0, 0.445), (0.27, 0.19, 0.175), 0.022)
    s.use(props.dark()).box((0, -0.093, 0.475), (0.16, 0.012, 0.022), 0.003)
    s.use(kit.painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).ball((0, -0.096, 0.415), 0.024, (1, 0.4, 1), 2)
    s.tube([(-0.135, -0.097, 0.525), (0.135, -0.097, 0.525)], 0.008, 6)
    paper = [kit.hue(c, worn=0, mottle=0.06) for c in ("#fbf0d8", "#f2dfc0", "#f6d9cf", "#e3e6ee")]
    for i in range(11):
        x, turn = -0.105 + 0.021 * i, r.uniform(-0.28, 0.28)
        s.use(paper[i % 4]).box((x, r.uniform(-0.06, 0.05), 0.56 + r.uniform(-0.012, 0.022)), (0.125, 0.006, 0.085), 0.002, (r.uniform(-0.25, 0.1), turn, r.uniform(-0.2, 0.2)))
    s.use(kit.hue("#c9473c", worn=0.1)).ball((-0.045, -0.082, 0.575), 0.012, (1, 0.5, 1), 2)
    s.use(blue).box((0.0, 0.115, 0.635), (0.285, 0.030, 0.20), 0.012, (-0.30, 0, 0))  # its lid, pushed right open
    return s.mesh()


def old_ring(p):
    """Flat old stones set in the sand, each its own, some mossed."""
    cx, cy, wide, long = RING
    r = np.random.default_rng(81)
    s = kit.Shape("old-ring", 81)
    n = 20
    for i in range(n):
        a = i * math.tau / n + r.uniform(-0.05, 0.05)
        x, y, z = p.on(cx + wide * math.cos(a), cy + long * math.sin(a))
        q = float(r.uniform(0.075, 0.115))
        s.use(props.grey() if r.random() < 0.6 else weathered()).ball((x, y, z + q * 0.10), q, (1.15, 1.0, 0.55), 3, 0.30)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def plant(p):
    for i, (u, away, k) in enumerate(((560, 14.1, 0.7), (965, 14.3, 0.5), (3040, 14.2, 0.55), (3330, 14.0, 0.75), (90, 13.8, 0.8))):
        p.stand(props.bush, i % 3 + 1, u, away, k, i * 1.3)
    r = p.r
    for i in range(120):
        if i % 9 == 0:
            cu, ca = float(r.choice((330, 3270)) + r.normal(0, 170)), float(r.uniform(5.0, 13.5))
        u, away = cu + float(r.normal(0, 90)), ca + float(r.normal(0, 0.3))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.2:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.55)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=380):
    r = np.random.default_rng(38)
    for _ in range(many):
        yield float(r.normal(1900, 760)), float(r.uniform(4.9, 14.6))


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, FOREGROUND, GROUND)
    sow(camera, GROUND, ((2600, 9.7, 0.3),), count=80_000 if look_only else 260_000, placed=PANEL, reach=WALL - 0.35)
    pebbles(p, grit())
    build_wall()
    horns()
    cloths()
    overgrown()
    sill()
    p.stand(mailbox, 9, 2600, 9.7, 1.0, 0.16)
    old_ring(p)
    plant(p)
    model.sun()
    model.sky()
    return camera


