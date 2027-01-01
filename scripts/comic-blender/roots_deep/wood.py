"""The roots, laid by where they show, in their own bark (bark.py)."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING
from kit import Shape
from roots.wood import smooth_line

from .bark import FINE, joined, limb
from .cave import away, heave
from .matter import rootlet
from .views import PANEL, ROOF, world



def holding_on(lobes, seed):
    """How a foot widens where it meets the floor: ridges that go on as toes."""
    r = np.random.default_rng(seed + 5)
    ways = [i * math.tau / lobes + float(r.uniform(-0.25, 0.25)) for i in range(lobes)]
    return ways, [float(r.uniform(0.7, 1.35)) for _ in ways], r


def toe(foot, thick, way, far, bend, up=False):
    """Out of the foot, down onto the floor, along it and under it; `up`: out
    of the crown, along the roof and into it."""
    line = []
    for u, high in ((0.15, 1.15), (0.75, 0.72), (1.25, 0.34), (1.85, 0.13), (2.5 + far, 0.05), (3.2 + 1.8 * far, -0.10)):
        a, d = way + bend * max(0.0, u - 1) / 4, u * thick
        x, y = foot[0] + d * math.cos(a), foot[1] + d * math.sin(a)
        line.append((x, y, ROOF - high * thick if up else float(heave(x, y)) + high * thick))
    path = smooth_line(line, 8)
    return path, thick * np.interp(np.linspace(0, 1, len(path)), (0, 0.3, 1), (0.42, 0.27, 0.045))


def wood(points, thick, seed, **how):
    """One root through places of the picture: (unit, row, how far)."""
    grown([world(*p) for p in points], thick, seed, **how)


def grown(points, thick, seed, *, planted=False, crowned=False, tone=0, mossy=0.5, lobes=7, near=False):
    """One root through places of the land; `thick`: half of what it measures
    at both its ends, or at even steps from one to the other (thin where it
    starts in the dark or in another root, so that no cut end shows). `planted`: it takes hold of the floor where it ends;
    `crowned`: of the roof too, where it starts. `near`: it stands close to us,
    so its bark is laid finer, and no toe lies across its foot."""
    path = smooth_line(points, 120)        # so fine that no ring of bark turns at a corner: it would show as a dash
    fine, toward_us = (FINE / 2, math.cos(1.25)) if near else (FINE, math.cos(0.55))
    u = np.linspace(0, 1, len(path))
    r = np.interp(u, np.linspace(0, 1, len(thick)), thick)
    if not planted:
        kit.stand(joined("root", [limb(path, r, seed, tone=tone, mossy=mossy, fine=fine)]), (0, 0, 0), index=THING)
        return
    foot, last = path[-1], thick[-1]
    ways, far, g = holding_on(lobes, seed)
    path = np.vstack([path, foot + np.outer((0.35, 0.7), (0, 0, -last))])
    r = np.append(r, (last, last))

    def swell(z, angle):
        low = np.clip(1 - (z - foot[2]) / (3.4 * last), 0, 1)[:, None]
        ridge = np.max([k * np.exp(-((np.angle(np.exp(1j * (angle - w))) / 0.30) ** 2)) for w, k in zip(ways, far)], 0)
        top = np.clip(1 - (ROOF - z) / (3.0 * last), 0, 1)[:, None] if crowned else 0
        return 1 + 0.42 * low ** 2 + 0.50 * ridge * low ** 2.4 + (0.35 + 0.45 * ridge) * top ** 2

    limbs = [limb(path, r, seed, back=(0, 1, 0), tone=tone, mossy=mossy, swell=swell, fine=fine)]
    for i, (w, k) in enumerate(zip(ways, far)):
        if math.cos(w + math.pi / 2) > toward_us:
            continue            # seen end on, it would look stuck on: the ridge is enough
        line, thin = toe(foot, last, w, k, float(g.uniform(-0.7, 0.7)))
        limbs.append(limb(line, thin, seed + 11 + i, back=(0, 0.2, -1), tone=tone, mossy=mossy))
    for i, (w, k) in enumerate(zip(ways, far) if crowned else ()):
        line, thin = toe(path[0], thick[0], w + 0.4, k * 0.8, float(g.uniform(-0.7, 0.7)), up=True)
        limbs.append(limb(line, thin, seed + 31 + i, back=(0, 0.2, 1), tone=tone, mossy=0))
    kit.stand(joined("root", limbs), (0, 0, 0), index=THING)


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
