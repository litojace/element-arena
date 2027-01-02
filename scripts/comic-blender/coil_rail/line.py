"""The track itself, in meters across, up and away: sleepers, two rails, the
spikes that hold them, the plate where two lengths of rail meet."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import THING
from kit import Shape, hue

from .views import METER, leaning

RAILS, NEAR, FAR = (-0.30, 1.12), 0.45, 34.0
HEAD, WAIST, FOOT, TALL, BED = 0.072, 0.022, 0.150, 0.160, 0.050
SLEEPER, APART, FIRST = 0.24, 0.62, 0.72
JOINT = 1.38                                                # how far away the two lengths meet


def m(*meters):
    return tuple(v * METER for v in meters)


def sleepers(s):
    away = FIRST
    while away < FAR:
        wood = hue(("#8a6a5a", "#7a5c50", "#947260")[s.rnd.randrange(3)], second="#5a4140", wood=True, grain=14, mottle=0.35, bump=0.5, rough=0.5, worn=0.35, vary=0)
        s.use(wood).box(m(0.425 + s.rnd.uniform(-0.02, 0.02), away + SLEEPER / 2, BED - 0.07), m(2.55, SLEEPER, 0.14), 0.014, (0, 0, s.rnd.uniform(-0.006, 0.006)))
        for x in (-0.80, 1.65):                             # an iron strap round each end
            s.use(P.iron()).box(m(x, away + SLEEPER / 2, BED - 0.066), m(0.035, SLEEPER + 0.012, 0.142), 0.004)
        away += APART


def rail(s, x):
    """Its foot, its waist, its worn head: one profile drawn out, in lengths
    that grow with the distance."""
    top = BED + TALL
    half = [(FOOT / 2, BED), (FOOT / 2, BED + 0.014), (WAIST / 2 + 0.012, BED + 0.034), (WAIST / 2, BED + 0.050), (WAIST / 2, top - 0.052), (HEAD / 2, top - 0.040), (HEAD / 2, top - 0.010), (HEAD / 2 - 0.012, top)]
    profile = half + [(-a, z) for a, z in half[::-1]]
    rusty = hue("#7c4a4c", second="#4d3040", rough=0.6, mottle=0.5, grain=9, worn=0.3, vary=0)
    bright = hue("#aab4d4", second="#dfe6f8", rough=0.16, metal=0.75, glow=0.22, mottle=0.12, grain=16, worn=0.1, vary=0)
    ways = [NEAR * (FAR / NEAR) ** (i / 40) for i in range(41)]
    for stuff, part in ((rusty, profile[:7]), (bright, profile[5:11]), (rusty, profile[9:])):
        s.use(stuff).sheet([[m(x + a, y, z) for a, z in part] for y in ways], smooth=False, both=True)


def spikes(s, x):
    away = FIRST + SLEEPER / 2
    while away < 9:
        for side in (-1, 1):
            s.use(P.steel(1)).box(m(x + side * (FOOT / 2 + 0.008), away, BED + 0.022), m(0.050, 0.030, 0.020), 0.008, (0, side * 0.25, 0))
            s.box(m(x + side * (FOOT / 2 + 0.022), away, BED + 0.006), m(0.024, 0.024, 0.03), 0.004)
        away += APART


def joint(s, x):
    """The plate bolted to the waist on the side we see, the gap over it."""
    face, z = x + WAIST / 2 + 0.010, BED + 0.076
    s.use(P.iron()).box(m(face, JOINT, z), m(0.020, 0.48, 0.066), 0.010)
    for u in (-0.175, -0.085, 0.085, 0.175):
        s.use(P.copper()).tube([m(face + 0.006, JOINT + u, z), m(face + 0.028, JOINT + u, z)], 0.017 * METER, 6, smooth=False)
        s.use(P.steel(1)).ball(m(face + 0.030, JOINT + u, z), 0.009 * METER, n=2)
    s.use(P.plain("#1c1c30")).box(m(x, JOINT, BED + TALL - 0.018), m(HEAD + 0.004, 0.009, 0.044), 0.0)


def stand():
    s = Shape("sleepers", 6)
    sleepers(s)
    kit.stand(leaning(s.mesh()), (0, 0, 0), index=THING)
    s = Shape("rails", 7)
    for x in RAILS:
        rail(s, x)
        spikes(s, x)
    joint(s, RAILS[0])
    kit.stand(leaning(s.mesh()), (0, 0, 0), index=THING)
