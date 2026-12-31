"""What lies and stands round the Wreck: her anchor and its chain, the old
mooring posts, and what the tide left on the sand."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from decking import weathered
from kinds import LITTLE, THING
from kit import TAU, hue
from mathutils import Euler, Matrix, Vector
from shallows import props
from things import rope

ANCHOR_TALL = 0.66
RING, RING_LEANS = 0.070, math.radians(62)  # half its width; how far over it lies
SET = (0.12, 0.30, 0.72)  # leaning, and turned so that arms and stock both show


def rusty(n=0):
    return hue(("#6b6468", "#77625a")[n % 2], second="#a3603f", rough=0.65, metal=0.25, mottle=0.24, grain=30, bump=0.5, worn=0.4, vary=0)


def anchor(seed):
    """Standing as she bit: one fluke down in the sand, her stock of wood, a
    ring in her head."""
    s = kit.Shape("ship-anchor", seed).use(rusty())
    H = ANCHOR_TALL
    s.move((0, 0, -0.05), SET)
    s.tube([(0, 0, -0.02), (0, 0, H * 0.5), (0, 0, H)], [0.044, 0.036, 0.030], 10)
    R = H * 0.52
    arc = [math.radians(d) for d in range(-74, 75, 8)]
    s.tube([(R * math.sin(a), 0, R - R * math.cos(a)) for a in arc], [0.018 + 0.026 * math.cos(a) for a in arc], 10)
    for sx in (-1, 1):  # flat palms on the two arms, a point past each
        a = math.radians(58)
        x, z = sx * R * math.sin(a), R - R * math.cos(a)
        s.move()
        frame = Matrix.LocRotScale(Vector((0, 0, -0.05)), Euler(SET), Vector((1, 1, 1)))
        s.m = frame @ Matrix.Translation((x, 0, z)) @ Matrix.Rotation(-sx * a, 4, "Y")
        a, b, lo, hi = -0.11 * sx, 0.13 * sx, 0.024, 0.052
        s.add([(a, -0.115, lo), (a, 0.115, lo), (b, 0, lo), (a, -0.115, hi), (a, 0.115, hi), (b, 0, hi)],
              [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
        s.m = frame
    s.use(kit.timber("#8a6446", "#4c3425", vary=0)).box((0, 0, H * 0.86), (0.075, 0.56, 0.070), 0.014)
    s.use(rusty(1))
    for y in (-0.20, -0.07, 0.07, 0.20):  # the bands that hold the stock
        s.box((0, y, H * 0.86), (0.086, 0.024, 0.082), 0.006)
    # the ring turns on the shank's head; the chain has pulled it over, clear
    # of the stock, and hangs from its far side
    over = lambda r: (-r * math.sin(RING_LEANS), r * math.cos(RING_LEANS))
    ring = []
    for a in np.linspace(0, TAU, 25):
        x, z = over(RING * (1 + math.sin(a)))
        ring.append((x, RING * math.cos(a), H + 0.004 + z))
    s.tube(ring, 0.015, 8)
    x, z = over(2 * RING)
    s.held = s.m @ Vector((x, 0, H + 0.004 + z))  # where the chain's first link goes round it
    s.held_along = (s.m.to_3x3() @ Vector((0, 1, 0))).normalized()  # the way the ring runs there
    s.move()
    return s


def chain(p, name, points, through, link=0.078):
    """Links along points of the world, each turned a quarter from the last.
    The first goes round a bar at points[0] that runs along `through`."""
    s = kit.Shape(name)
    pts = [Vector(q) for q in points]
    along = np.concatenate([[0], np.cumsum([(b - a).length for a, b in zip(pts, pts[1:])])])
    spot = lambda d: Vector([float(np.interp(d, along, [q[i] for q in pts])) for i in range(3)])
    for i in range(int(along[-1] / link)):
        a, b = spot(i * link), spot((i + 1) * link)
        way = (b - a).normalized()
        across = (through - way * through.dot(way)).normalized()
        turn = Matrix((way, across.cross(way), across)).transposed().to_4x4()
        s.m = Matrix.Translation((a + b) / 2) @ turn @ Matrix.Rotation(math.pi / 2 * (i % 2) + 0.35 * min(1, i / 4), 4, "X")
        s.use(rusty(i))
        s.tube([(link * 0.68 * math.cos(t), link * 0.36 * math.sin(t), 0) for t in np.linspace(0, TAU, 13)], link * 0.115, 6)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def mooring_post(seed):
    """An old post of the ships' way in: its head worn round, a rope still
    round it, weed and barnacles as high as the tide comes."""
    s = kit.Shape("mooring-post", seed)
    lean, tall = (0.07, -0.09, 0.12, 0.03)[seed % 4], 1.0
    line = lambda z: (lean * z, 0, z)
    s.use(weathered(2 if seed % 2 else 0)).tube([line(z) for z in (-0.2, 0.0, 0.5, 0.96)], [0.104, 0.098, 0.088, 0.084], 16)
    s.lathe([(0.084, 0.96), (0.076, 0.995), (0.050, 1.012), (0.004, 1.016)], 16, line(0)[:2] + (0,) if not lean else (lean * 0.96, 0, 0))
    if seed % 3 != 1:
        s.use(rope())
        for i in range(3):
            z = 0.72 + 0.034 * i
            s.lathe([(0.083, -0.019), (0.104, 0), (0.083, 0.019)], 18, line(z), close=False)
        s.tube([(line(0.72)[0] + 0.075, -0.07, 0.72), (line(0.6)[0] + 0.085, -0.075, 0.60), (line(0.45)[0] + 0.070, -0.075, 0.46)], [0.016, 0.016, 0.012], 6)
    shell = hue("#efe6d6", second="#cdbfae", worn=0.3, vary=0)
    for _ in range(34):
        a, z = s.rnd.uniform(math.pi, TAU), abs(s.rnd.gauss(0.10, 0.09))
        s.use(shell).ball((line(z)[0] + 0.095 * math.cos(a), 0.095 * math.sin(a), z), s.rnd.uniform(0.008, 0.019), n=1)
    s.use(hue("#5a8747", rough=0.6, worn=0, vary=0))
    for _ in range(12):
        a = s.rnd.uniform(math.pi, TAU)
        x, y = 0.098 * math.cos(a), 0.098 * math.sin(a)
        s.tube([(x, y, 0.13), (x * 1.12, y * 1.12, 0.06), (x * 1.5, y * 1.6, 0.012)], [0.010, 0.014, 0.004], 5)
    return s.mesh()


def shells_on(s, x0, x1, y, z0, z1, many):
    """Barnacles in little crowds on a wall that faces us."""
    r = s.rnd
    s.use(hue("#efe6d6", second="#cdbfae", worn=0.3, vary=0))
    for _ in range(many // 6):
        x, z = r.uniform(x0, x1), r.uniform(z0, z1)
        for _ in range(6):
            s.ball((x + r.gauss(0, 0.035), y, z + r.gauss(0, 0.022)), r.uniform(0.006, 0.013), n=1)


def little(seed):
    """What the tide leaves: weed, a star, a scallop or a stone."""
    kind = (props.weed, props.weed, props.sea_star, props.weed, props.scallop, props.sea_star)[seed % 6]
    return kind(seed)


def strewn(p, spots):
    """Little things at (across, away, size), each its own way round."""
    for i, (u, away, k) in enumerate(spots):
        p.stand(little, i % 12, u, away, k, float(p.r.uniform(-1.2, 1.2)), LITTLE)
