"""The roots, laid by where they show, in their own bark (bark.py)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING
from kit import Shape
from roots.wood import smooth_line

from .bark import FINE, joined, limb
from .cave import away
from .foot import Foot
from .matter import rootlet
from .views import PANEL, ROOF, world



def wood(points, thick, seed, **how):
    """One root through places of the picture: (unit, row, how far)."""
    grown([world(*p) for p in points], thick, seed, **how)


def grown(points, thick, seed, *, planted=False, crowned=False, tone=0, mossy=0.5, lobes=7, near=False):
    """One root through places of the land; `thick`: half of what it measures
    at both its ends, or at even steps from one to the other (thin where it
    starts in the dark or in another root, so that no cut end shows). `planted`: it takes hold of the floor where it ends;
    `crowned`: of the roof too, where it starts. `near`: it stands close to us,
    so its bark is laid finer and in smaller plates."""
    path = smooth_line(points, 120)        # so fine that no ring of bark turns at a corner: it would show as a dash
    look = dict(tone=tone, **(dict(fine=FINE * 0.72, plate=0.44) if near else {}))
    r = np.interp(np.linspace(0, 1, len(path)), np.linspace(0, 1, len(thick)), thick)
    if not planted:
        kit.stand(joined("root", [limb(path, r, seed, mossy=mossy, **look)]), (0, 0, 0), index=THING)
        return
    foot, last = Foot(path[-1], thick[-1], seed, lobes), thick[-1]
    path = np.vstack([path, path[-1] + np.outer((0.35, 0.7), (0, 0, -last))])
    r = np.append(r, (last, last))
    limbs = [limb(path, r, seed, back=(0, 1, 0), mossy=mossy, swell=lambda z, angle: foot.swell(z, angle, crowned), **look)]
    limbs += [limb(line, thin, seed + 11 + i, back=(0, 0.2, -1), mossy=mossy * 0.4, swell=lambda z, angle: (1, 0.28), **look) for i, line, thin in foot.toes()]
    if crowned:
        limbs += [limb(line, thin, seed + 31 + i, back=(0, 0.2, 1), mossy=0, **look) for i, line, thin in Foot(path[0], thick[0], seed, lobes).claws()]
    kit.stand(joined("root", limbs), (0, 0, 0), index=THING)
    foot.heap()


def fall(x0, x1, thick, bow, seed, before=0.25):
    """One down the wall from the roof to the floor; places are parts of the
    width, `thick` the picture's units."""
    u0, u1 = x0 * 3600, x1 * 3600
    d0, d1 = float(away(u0)) - before, float(away(u1)) - before
    top = PANEL.horizon + PANEL.focal * (PANEL.eye - ROOF - 0.15) / d0
    low = PANEL.horizon + PANEL.focal * PANEL.eye / d1
    r = thick / 2 * d1 / PANEL.focal
    points = ((u0, top, d0), (u0 + bow, top + (low - top) * 0.35, d0), (u1 + bow * 0.5, top + (low - top) * 0.7, d1), (u1, low, d1))
    wood(points, (r, r), seed, planted=True, crowned=True, tone=seed)


def pillar(unit, row, lean, seed, thick=0.155):
    """Thick as a door, from past the roof down to the floor at `row`."""
    d = PANEL.away_at(row)
    points = ((unit - lean * 2, -330, d), (unit + lean * 0.8, 180, d), (unit - lean * 0.6, 420, d), (unit + lean * 0.4, 640, d), (unit, row, d))
    wood(points, (thick, thick * 1.05), seed, planted=True, near=True)


def hanging(name, spots, seed, long=(0.08, 0.42)):
    """Thin ones out of an edge over us: (unit, away, how high)."""
    s = Shape(name, seed)
    r = s.rnd
    for u, d, z in spots:
        x, y = PANEL.spot(u, d)
        deep, a, b, k = r.uniform(*long), r.uniform(-0.12, 0.12), r.uniform(-0.05, 0.05), r.uniform(0.006, 0.014)
        line = smooth_line([(x, y, z + 0.05), (x + a * 0.3 + b, y, z - 0.35 * deep), (x + a * 0.8, y, z - 0.7 * deep), (x + a, y, z - deep)], 5)
        s.use(rootlet(r.randrange(2))).tube([tuple(p) for p in line], [k * (1 - 0.92 * i / len(line)) for i in range(len(line))], 6)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def from_the_roof(seed, many=54):
    r = np.random.default_rng(seed)
    units, far = r.uniform(0, 3600, many), r.uniform(6.6, 11.5, many)
    keep = far < away(units) - 0.4
    hanging("roof-rootlets", [(float(u), float(d), ROOF) for u, d in zip(units[keep], far[keep])], seed + 1, (0.05, 0.24))
