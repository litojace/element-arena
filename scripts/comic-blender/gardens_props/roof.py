"""The Lantern Workshop's roof, to sit on: round tiles in courses down from
the ridge, each course's lip over the next."""
import trailkit  # noqa: F401
import kit
from gardens.masonry import trim
from gardens_moon import moonlight
from kinds import THING
from kit import Shape, hue

from .views import EASELS

E = EASELS["roof"]
RIDGE, EAVE = 40, 420       # the ridge's foot, where the picture ends
FALL, COURSE, RIB = 0.62, 0.082, 0.050


def tile(n):
    """The town's ink-blue, calmer than the map's: it fills half the panel."""
    return hue(("#403f7c", "#4c4b8c")[n % 2], second="#5b5a92", rough=0.55, mottle=0.22, worn=0.25, vary=0.02)


def slope(t):
    """How far off and how high, that far down from the ridge."""
    _, y, z = E.at(0, RIDGE)
    return y - t, z - t * FALL


def tiles(s, x0, x1, courses):
    many = round((x1 - x0) / RIB)
    for j in range(courses):
        (y0, z0), (y1, z1) = slope(j * COURSE - 0.012), slope((j + 1) * COURSE)
        lip = 0.010
        s.use(hue("#34336a", second="#403f78", mottle=0.2, worn=0, vary=0)).sheet([[(x0, y1, z1 + lip), (x1, y1, z1 + lip)], [(x0, y0, z0), (x1, y0, z0)]], smooth=False)
        s.sheet([[(x0, y1, z1 - 0.004), (x1, y1, z1 - 0.004)], [(x0, y1, z1 + lip), (x1, y1, z1 + lip)]], smooth=False)
        for i in range(many + 1):
            x = x0 + i * (x1 - x0) / many + s.rnd.uniform(-1, 1) * 0.0014
            up = s.rnd.uniform(0, 0.003)
            s.use(tile(1 if s.rnd.random() < 0.55 else 0))
            s.tube([(x, y0, z0 + 0.006), (x, y1, z1 + lip + 0.005 + up)], [0.0135, 0.0165], 10)
            s.use(trim()).ball((x, y1 - 0.0005, z1 + lip + 0.005 + up), 0.0085, (1, 0.45, 1), 1)


def ridge(s, x0, x1):
    _, y, z = E.at(0, RIDGE)
    for k, (wide, tall) in enumerate(((0.085, 0.020), (0.070, 0.018))):
        s.use(tile(k)).box(((x0 + x1) / 2, y, z + 0.012 + k * 0.018), (x1 - x0, wide, tall), 0.004)
    long, n = 0.135, 0
    x = x0 + 0.05
    while x < x1 - 0.05:
        s.use(tile(n % 2)).tube([(x, y, z + 0.043), (min(x + long, x1 - 0.05), y, z + 0.043)], [0.024, 0.0215], 14)
        x, n = x + long - 0.006, n + 1
    for end, way in ((x0, -1), (x1, 1)):  # its ends turn up
        s.use(trim()).tube([(end - way * 0.075, y, z + 0.043), (end - way * 0.035, y, z + 0.052), (end - way * 0.008, y, z + 0.078)], [0.026, 0.024, 0.008], 12)


def build(camera, look_only=False):
    x0, x1 = E.at(2, RIDGE)[0], E.at(E.w - 2, RIDGE)[0]
    s = Shape("sit-roof", 14)
    tiles(s, x0, x1, 7)
    ridge(s, x0, x1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    moonlight(way=(0.45, 0.20, -0.80), strong=1.5, sky_strong=0.72)
    return E.camera
