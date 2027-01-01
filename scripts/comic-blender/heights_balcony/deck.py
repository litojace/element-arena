"""The balcony: the Nest's marble with gold in its joints, round at its left
end where one steps off a ship, a balustrade along its back. Numbers from
scenery/paint/heights-balcony.ts."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from heights import palette as P
from heights.crescent import crescent, star
from heights.props import marble
from kinds import PAVING, THING
from kit import Shape, hue
from things import gold

BACK, LEFT, ROUND = 716, 1300, 330
RAIL_ROW, RAIL_FROM, UP, GAP, EVERY = 728, 1660, 104, 40, 7
FACE = 0.16      # its rim's height
JOINT = 0.012
TONES = ("#d9cdee", "#cfc2e8", "#e0d6f2")


def bezier(a, b, c, d, n):
    return [tuple((1 - t) ** 3 * p + 3 * t * (1 - t) ** 2 * q + 3 * t * t * (1 - t) * r + t ** 3 * s for p, q, r, s in zip(a, b, c, d)) for t in np.linspace(0, 1, n)]


def bulging(points):
    """The points' hull, counterclockwise: slabs are cut to it, so it may have
    no hollow."""
    def half(line):
        out = []
        for p in line:
            while len(out) > 1 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) <= (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]):
                out.pop()
            out.append(p)
        return out[:-1]
    line = sorted(set(points))
    return half(line) + half(line[::-1])


def outline(camera):
    """Its edge on the ground, counterclockwise."""
    end = LEFT + ROUND
    seen = [(3900, 990), (3900, BACK), (end, BACK)]
    seen += bezier((end, BACK), (LEFT + 90, BACK), (LEFT, BACK + 46), (LEFT, BACK + 104), 36)[1:]
    seen += bezier((LEFT, BACK + 104), (LEFT, BACK + 150), (LEFT + 60, 910), (LEFT + 150, 990), 24)[1:]
    return bulging([tuple(float(p) for p in camera.spot(u, camera.away_at(row))) for u, row in seen])


def clipped(ring, edge):
    """What of a ring of points lies inside `edge`; both bulge outward and run
    counterclockwise."""
    for (ax, ay), (bx, by) in zip(edge, edge[1:] + edge[:1]):
        inside = lambda p: (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax)
        out = []
        for p, q in zip(ring, ring[1:] + ring[:1]):
            d0, d1 = inside(p), inside(q)
            if d0 >= 0:
                out.append(p)
            if d0 * d1 < 0:
                t = d0 / (d0 - d1)
                out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
        ring = out
        if len(ring) < 3:
            return []
    return ring


def cuts(first, last, wide):
    """Where joints and slabs begin and end, by turns."""
    at, out = first, []
    while at < last:
        out += [(at, at + JOINT, True), (at + JOINT, at + wide, False)]
        at += wide
    return out


def inward(edge, by):
    """The same edge, `by` in from every side of it."""
    n, out = len(edge), []
    for i, (x, y) in enumerate(edge):
        (ax, ay), (bx, by_) = edge[i - 1], edge[(i + 1) % n]
        come, go = math.dist((ax, ay), (x, y)), math.dist((x, y), (bx, by_))
        ux, uy, vx, vy = (x - ax) / come, (y - ay) / come, (bx - x) / go, (by_ - y) / go
        k = by / (1 + ux * vx + uy * vy)  # where the two sides, moved in, meet
        out.append((x - (uy + vy) * k, y + (ux + vx) * k))
    return out


def floor(camera):
    """One level sheet, marble and gold by turns: a step would be inked."""
    edge = outline(camera)
    inner = inward(edge, 0.055)
    s, r = Shape("balcony-floor", 3), np.random.default_rng(8)
    tones = [hue(c, second=P.MARBLE_LIT, mottle=0.14, grain=13, worn=0.25, vary=0.02) for c in TONES]
    for x0, x1, gx in cuts(-2.6, 7.0, 0.52):
        for y0, y1, gy in cuts(3.6, 9.2, 0.62):
            ring = clipped([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], inner)
            if ring:
                s.use(gold() if gx or gy else tones[int(r.integers(3))]).add([(*p, 0.0) for p in ring], [tuple(range(len(ring)))])
    n = len(edge)
    s.use(gold()).add([(*p, 0.0) for p in edge + inner], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    return edge


def rim(edge):
    """Plum under the gold lip, moons and stars by turns, as round the deck."""
    s = Shape("balcony-rim", 4)
    line = lambda out, z: [(x, y, z) for x, y in inward(edge, -out)[1:]]
    s.use(hue(P.PLUM, second="#7d69c0", mottle=0.12, worn=0.3, vary=0)).sheet([line(0, -0.005), line(0, -FACE)], smooth=False)
    s.use(gold())
    for z0, z1 in ((-0.030, 0.0), (-FACE - 0.012, -FACE + 0.014)):
        s.sheet([line(0, z1), line(0.012, z1 - 0.004), line(0.012, z0 + 0.004), line(0, z0)], smooth=False)
    s.use(marble(2)).sheet([line(-0.02, -FACE), line(-0.35, -FACE - 0.28)], smooth=False)
    s.use(hue("#f6cd6a", second="#ffe6a8", rough=0.4, glow=0.12, worn=0.3, vary=0))
    round_end = [p for p in edge if p[0] < edge[0][0] + 1.6]
    for i in range(6, len(round_end) - 1, 5):
        (ax, ay), (x, y), (bx, by) = round_end[i - 1], round_end[i], round_end[i + 1]
        s.move((x, y, -FACE / 2 - 0.008), (0, 0, math.atan2(by - ay, bx - ax)))
        (star if i % 2 else crescent)(s, (0, 0, 0), 0.030, 0.02)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rail(camera):
    away = camera.away_at(RAIL_ROW)
    k = away / camera.focal
    up = UP * k
    s = Shape("balcony-rail", 5)
    x0, x1 = camera.spot(RAIL_FROM, away)[0], camera.spot(3760, away)[0]
    s.use(marble(0)).box(((x0 + x1) / 2, away, 0.06 * up), (x1 - x0, 0.26 * up, 0.12 * up), 0.004)
    s.box(((x0 + x1) / 2, away, 0.93 * up), (x1 - x0, 0.27 * up, 0.14 * up), 0.010)
    s.use(gold()).box(((x0 + x1) / 2, away, 1.02 * up), (x1 - x0, 0.17 * up, 0.045 * up), 0.004)
    s.box(((x0 + x1) / 2, away - 0.10 * up, 0.84 * up), (x1 - x0, 0.05 * up, 0.035 * up), 0.003)
    for i in range(int((x1 - x0) / (GAP * k)) + 1):
        x = x0 + i * GAP * k
        if i % EVERY:
            s.use(marble(0)).lathe([(0.070 * up, 0.12 * up), (0.115 * up, 0.30 * up), (0.050 * up, 0.55 * up), (0.080 * up, 0.76 * up), (0.095 * up, 0.86 * up)], 18, (x, away, 0))
            continue
        s.use(marble(0)).box((x, away, 0.56 * up), (0.30 * up, 0.32 * up, 1.12 * up), 0.010)
        s.use(marble(1)).box((x, away, 0.08 * up), (0.40 * up, 0.40 * up, 0.16 * up), 0.008)
        s.use(gold()).box((x, away, 1.14 * up), (0.40 * up, 0.40 * up, 0.06 * up), 0.006)
        s.use(marble(0)).ball((x, away, 1.28 * up), 0.13 * up, n=4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand(camera):
    rim(floor(camera))
    rail(camera)
