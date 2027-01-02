"""Old stone frogs on stone lily pads: two to hide behind, and the great one
on the bank that the marsh is kept by. Balls of clay pressed into one body,
then its few lines cut in."""
import math

import bpy
import courtkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from . import palette as P

HEAD, HEAD_SIZE = (0.0, -0.07, 0.255), (0.262, 0.190, 0.140)
EYE, EYE_R = (0.128, -0.075, 0.385), 0.078


def stone(mossy=0.80):
    return kit.hue(P.STONE, second=P.STONE_WARM, mottle=0.16, grain=11, bump=0.55, worn=0.45, vary=0.04, moss=P.MOSS, mossy=mossy)


def _line():
    return kit.hue(P.STONE_CUT, worn=0, mottle=0.05, vary=0)


def _clay(s):
    s.ball((0, 0.09, 0.175), 1, (0.285, 0.235, 0.185), 4)
    s.ball(HEAD, 1, HEAD_SIZE, 4)
    s.ball((0, -0.13, 0.13), 1, (0.17, 0.12, 0.12), 3)         # its throat
    for side in (-1, 1):
        s.ball((side * EYE[0], EYE[1], EYE[2]), EYE_R, n=3)
        s.ball((side * 0.245, 0.06, 0.125), 1, (0.105, 0.165, 0.130), 3)   # thigh
        s.ball((side * 0.275, -0.115, 0.030), 1, (0.075, 0.095, 0.034), 3)  # hind foot
        s.tube([(side * 0.150, -0.10, 0.20), (side * 0.185, -0.195, 0.115), (side * 0.140, -0.245, 0.030)], [0.055, 0.046, 0.040], 12)
        for toe in (-1, 0, 1):
            s.ball((side * 0.140 + toe * 0.036, -0.285 + 0.008 * abs(toe), 0.022), 0.024, (1, 1.3, 0.8), 2)
    return s


def _fused(shape, fine=0.0105):
    """The pieces pressed into one skin."""
    o = kit.stand(shape.mesh(), (0, 0, 0))
    m = o.modifiers.new("one", "REMESH")
    m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", fine, True
    soft = o.modifiers.new("worn", "SMOOTH")
    soft.factor, soft.iterations = 0.6, 9
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    me.materials.clear()
    return me


def _on_head(x, dz):
    """The point of the head's front at this place, a hair inside its skin."""
    rx, ry, rz = HEAD_SIZE
    return x, HEAD[1] - ry * math.sqrt(max(0.02, 1 - (x / rx) ** 2 - (dz / rz) ** 2)) + 0.002, HEAD[2] + dz


def _lines(s, asleep):
    s.use(_line())
    wide = 0.205
    s.tube([_on_head(wide * u, -0.040 + 0.050 * abs(u) ** 2.4) for u in [k / 12 - 1 for k in range(25)]], [0.004] + [0.0085] * 23 + [0.004], 7)
    for side in (-1, 1):
        s.ball(_on_head(side * 0.030, 0.040), 0.0085, n=1)
        ex, r = side * EYE[0], EYE_R * 0.985
        if asleep:
            # A lid's lower edge: a bow that hangs, as in sleep.
            bow = []
            for k in range(13):
                a = (k / 12 - 0.5) * 1.9
                low = 0.30 - 0.36 * math.cos(a)
                flat = math.sqrt(1 - low * low)
                bow.append((ex + r * flat * math.sin(a), EYE[1] - r * flat * math.cos(a), EYE[2] + r * low))
            s.tube(bow, [0.003] + [0.0075] * 11 + [0.003], 6)
        else:
            look = (ex + side * 0.012, EYE[1] - r * 0.90, EYE[2] + 0.010)
            s.ball(look, 0.034, (1, 0.45, 1), 3)
    return s


_BODIES = []


def body():
    if not _BODIES or _BODIES[0].name not in bpy.data.meshes:
        _BODIES[:] = [_fused(_clay(Shape("frog").use(stone())))]
    return _BODIES[0]


def frog(at, size=1.0, turn=0.0, asleep=True, mossy=0.80):
    """A frog at `at` (units), about 0.7 units wide at size 1, facing us."""
    me = body().copy()
    me.materials.append(stone(mossy))
    lines = _lines(Shape("frog-lines"), asleep).mesh()
    return [kit.stand(m, at, size, turn, THING) for m in (me, lines)]


def flagstone(at, half, deep, high, seed=1):
    """The squared, mossy slab a frog sits on: it fills the ground that is
    solid, so that what stops you is there to see. `half` its width, `deep`
    from front to back; `at` is the middle of its front edge."""
    s = Shape("flagstone", seed).use(stone(0.72))
    n = 96
    worn = [s.rnd.uniform(-0.007, 0.0) for _ in range(12)]

    def at_(k, q, z):
        a = k * math.tau / n
        c, d = math.cos(a), math.sin(a)
        r = (abs(c) ** 9 + abs(d) ** 9) ** (-1 / 9)      # a square with its corners rubbed round
        r = r * q + worn[(k * 12 // n) % 12] * q
        return half * r * c, deep / 2 * (1 + r * d), z
    s.sheet([[at_(k, q, z) for k in range(n + 1)] for q, z in ((0.02, 0.0), (0.985, 0.0), (1.0, high * 0.5), (0.99, high * 0.9), (0.96, high), (0.5, high), (0.02, high))])
    return [kit.stand(s.mesh(), at, index=THING)]


def lily_base(at, radius, high, seed=1):
    """A stone lily pad: a thick round slab with its slit and its veins."""
    s = Shape("lily-base", seed).use(stone(0.66))
    n = 96
    slit = -0.95
    def at_(k, q, z):
        a = k * math.tau / n
        off = math.atan2(math.sin(a - slit), math.cos(a - slit))
        r = radius * q * (1 - 0.34 * math.exp(-(off / 0.10) ** 2))
        vein = 0.007 * abs(math.cos(a * 5)) ** 12 * min(1, q * 1.6) if z > high * 0.9 else 0
        return r * math.cos(a), r * math.sin(a), z + vein
    rows = [(0.93, 0.0), (0.985, high * 0.25), (1.0, high * 0.70), (0.985, high), (0.93, high * 1.10), (0.86, high), (0.6, high * 0.96), (0.3, high * 0.95), (0.02, high * 0.95)]
    s.sheet([[at_(k, q, z) for k in range(n + 1)] for q, z in rows])
    return [kit.stand(s.mesh(), at, index=THING)]
