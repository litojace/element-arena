"""Tidefin's rowboat from a little above, in two halves, so that whoever sits
in it is between them (paint/gardens-boat.ts: RIM, FREE, WATER)."""
import math

import trailkit  # noqa: F401
from gardens.masonry import wood
from gardens_moon import moonlight
from kit import hue, timber

from .views import EASELS

E = EASELS["boat_far"]
U = E.px()
RIM, FREE = (248, 62, 226), 44          # its gunwale's middle and half length; how deep the water lies under it
DEEP = 34 * U * E.away / ((62 + 900) * U)  # so that the gunwale is 34 pixels up and down
STRAKES, N = 4, 48
SIDE = {"far": 1, "near": -1}


def ring(part, out=0.0):
    """The hull's line `part` of the way from the water up to the gunwale:
    how far along and across from its middle, and how high, at an angle from
    the bow round the far side."""
    x0, y0, z0 = E.at(RIM[0] - 8 * (1 - part), RIM[1])
    long, wide = (200 + 26 * part ** 0.8) * U + out, DEEP * (0.76 + 0.24 * part ** 0.7) + out

    def at(a):
        bow = max(0.0, math.cos(a)) ** 6
        stern = max(0.0, -math.cos(a)) ** 8
        return (x0 + math.cos(a) * long + bow * 26 * U * part, y0 + math.sin(a) * wide * (1 - 0.35 * bow),
                z0 - FREE * U * (1 - part) + (bow * 24 + stern * 6) * U * part)
    return at


def half(which):
    """Its angles, stern to bow, on the far side or the near one."""
    return [SIDE[which] * math.pi * (1 - i / N) for i in range(N + 1)]


def planks(s, which):
    """Laid planks, each lapping the one under it: pale old paint on the
    outside, bare wood within."""
    way = 1 if which == "near" else -1
    for i in range(STRAKES):
        low, high = i / STRAKES, (i + 1) / STRAKES + 0.03
        s.use(hue(("#a79fce", "#9a92c4")[i % 2], second="#7a5a66", mottle=0.45, grain=11, worn=0.6, vary=0.03) if which == "near" else timber(("#7a5564", "#8a6270")[i % 2], "#3a2540"))
        a, b = ring(low, 0.010 * way), ring(min(1, high), 0.003 * way)
        rows = [[a(t) for t in half(which)], [b(t) for t in half(which)]]
        s.sheet(rows, both=True)


def gunwale(s, which):
    top = ring(1.0)
    s.use(wood(1)).tube([top(t) for t in half(which)], 5.2 * U, 10)


def bottom(s):
    """Its boards within, down in the dark, and two benches across."""
    low = ring(0.12, -0.01)
    far, near = [low(t) for t in half("far")], [low(t) for t in half("near")]
    s.use(timber("#5e4058", "#3a2540"))
    s.sheet([near, far], smooth=False)
    seat = ring(0.62, -0.012)
    for x in (128, 330):
        u0, u1 = E.at(x, 0)[0], E.at(x + 46, 0)[0]
        x0, _, _ = E.at(RIM[0], RIM[1])
        mid, y, z = (u0 + u1) / 2, E.away, seat(math.pi / 2)[2]
        reach = DEEP * 0.90 * math.sqrt(max(0.05, 1 - ((mid - x0) / (222 * U)) ** 2))
        s.use(wood(1)).box((mid, y, z), (u1 - u0, 2 * reach, 0.016), 0.003)


def night():
    moonlight(way=(0.42, 0.50, -0.72), strong=1.9, sky_strong=0.72)
