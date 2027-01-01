"""The avenue's palms in their marble pots: no two alike, a ringed trunk that
bends a little, a crown of feathered fronds with the light through them."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from marblework import pot
from mathutils import Vector
from promenade.land import marble

GREENS = ("#9ccf68", "#b9de7c", "#d8f09c", "#7fb760")
DRY = ("#c8a05a", "#a9834a")


@dataclass(frozen=True)
class Habit:
    """How one palm has grown: its height against the plan's, how it leans and
    bends, how many fronds, how far they fall, whether an old one still hangs."""
    tall: float
    lean: float
    bow: float
    fronds: int
    fall: float
    old: bool


HABITS = (Habit(1.02, 0.12, 0.045, 12, 0.42, True), Habit(0.86, -0.07, -0.040, 10, 0.34, False),
          Habit(1.20, 0.16, -0.055, 13, 0.50, False), Habit(0.94, 0.04, 0.060, 11, 0.38, True), Habit(1.10, -0.11, 0.050, 12, 0.46, False))


def sunlit(material, much=0.55):
    """A leaf's own colour with light coming through it from behind."""
    tree = material.node_tree
    if "through" in tree.nodes:
        return material
    leaf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    out = next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL")
    glow, both = tree.nodes.new("ShaderNodeBsdfTranslucent"), tree.nodes.new("ShaderNodeMixShader")
    glow.name, both.inputs[0].default_value = "through", much
    tree.links.new(leaf.inputs["Base Color"].links[0].from_socket, glow.inputs[0])
    tree.links.new(leaf.outputs[0], both.inputs[1])
    tree.links.new(glow.outputs[0], both.inputs[2])
    tree.links.new(both.outputs[0], out.inputs[0])
    return material


def blade(s, root, way, side, long):
    """One leaflet, long and pointed: narrow where it grows, widest a third of
    the way along, its tip hanging."""
    half, body, tip = side * long * 0.055, root + way * long * 0.36, root + way * long
    body.z -= long * 0.03
    tip.z -= long * 0.20
    near = root + way * long * 0.02
    s.add([near - half * 0.4, near + half * 0.4, body + half, tip, body - half], [(0, 1, 2, 4), (4, 2, 3)])


def frond(s, top, turn, long, up, wide, leaf, fall=0.55):
    """One frond: a rib that rises and falls, a comb of blades along both its
    sides, longest in its middle, and one to end it."""
    ca, sa, n = math.cos(turn), math.sin(turn), 46
    at = lambda u: Vector((top[0] + ca * long * u * (1 - 0.20 * u), top[1] + sa * long * u * (1 - 0.20 * u), top[2] + long * (up * u - (up + fall) * u ** 2.1)))
    rib = [at(k / n) for k in range(n + 1)]
    s.use(leaf).tube([tuple(p) for p in rib], [0.013 - 0.00024 * k for k in range(n + 1)], 5)
    out = Vector((-sa, ca, 0))  # level, across the rib
    for k in range(4, n):
        along = (rib[k + 1] - rib[k]).normalized()
        w = 1.45 * wide * math.sin(math.pi * min(1, 0.10 + 0.84 * k / n)) ** 0.7
        for side in (-1, 1):
            way = (out * side * s.rnd.uniform(0.70, 0.90) + along * s.rnd.uniform(0.60, 0.85) + Vector((0, 0, -s.rnd.uniform(0.20, 0.50)))).normalized()
            blade(s, rib[k], way, along, w * s.rnd.uniform(0.82, 1.12))
    blade(s, rib[n], (rib[n] - rib[n - 1]).normalized(), out, wide * 0.7)


def trunk(s, habit, tall, high):
    """Ringed where each old frond stood; gives back a point of it by height."""
    at = lambda u: (habit.lean * tall * u ** 1.7 + habit.bow * tall * math.sin(math.pi * u), 0, 0.22 + (high - 0.22) * u)
    thick = lambda u: 0.066 - 0.026 * u + 0.022 * max(0.0, 1 - u * 7)
    line = [i / 14 for i in range(15)]
    s.use(hue("#a98660", second="#86654a", strata=("#775639", 22), grain=26, bump=0.5, worn=0.2, vary=0.03)).tube([at(u) for u in line], [thick(u) for u in line], 14)
    s.use(hue("#8d6b4a", second="#a98660", worn=0.2, vary=0))
    for i in range(2, 34):
        x, y, z = at(i / 34)
        r = thick(i / 34)
        s.lathe([(r - 0.004, 0.0), (r + 0.006, 0.010), (r - 0.002, 0.022)], 14, (x, y, z), close=False)
    return at


def stand(at, tall, turn, seed, spread=1.0):
    """`spread`: how far its crown reaches, against what it has grown to."""
    s, habit = Shape("avenue-palm", seed), HABITS[seed % len(HABITS)]
    r, tall = s.rnd, tall * habit.tall
    pot(s, 0, 0, 0.17, 0.25, marble)
    top = trunk(s, habit, tall, tall * 0.74)(1.0)
    greens = [sunlit(hue(c, worn=0, mottle=0.12, bump=0.05, glow=0.12, vary=0.03)) for c in GREENS]
    for i in range(habit.fronds):
        share = i / (habit.fronds - 1)
        up = 0.18 + 1.15 * share ** 1.2 + r.uniform(-0.10, 0.10)  # the lowest droop, the last stand up
        frond(s, top, i * 2.39996 + r.uniform(-0.25, 0.25), spread * tall * r.uniform(0.44, 0.64) * (1 - 0.22 * share), up, tall * 0.088, greens[3 if i < 3 else i % 3], habit.fall + r.uniform(-0.1, 0.12))
    if habit.old:
        for i, a in enumerate((2.6, 5.4)):
            frond(s, (top[0], 0, top[2] - 0.03), a, spread * tall * (0.30 - 0.07 * i), -0.55, tall * 0.062, hue(DRY[i], worn=0, mottle=0.14, bump=0.05, vary=0), 0.55)
    s.use(hue("#7a5434", worn=0.2))
    for i in range(5):
        a = i * math.tau / 5
        s.ball((top[0] + 0.045 * math.cos(a), 0.045 * math.sin(a), top[2] - 0.05), 0.034, n=2)
    return kit.stand(s.mesh(), at, 1.0, turn, THING)
