"""Moons and stars cut out of gold."""
import math


def crescent(s, at, r, thick, turn=0.0):
    """A crescent standing in the picture's plane, its horns to the right and
    up a little with `turn`; `r` its outer half width."""
    x, y, z = at
    outer = [(r * math.cos(a), r * math.sin(a)) for a in [math.radians(52 + 256 * i / 40) for i in range(41)]]
    # the inner edge: a circle through both horns, its middle further right
    hx, hz = outer[0]
    mx = 0.42 * r
    q = math.hypot(hx - mx, hz)
    a0 = math.atan2(hz, hx - mx)
    inner = [(mx + q * math.cos(a), q * math.sin(a)) for a in [-a0 - (math.tau - 2 * a0) * i / 32 for i in range(1, 32)]]
    c, k = math.cos(turn), math.sin(turn)
    ring = [(x + c * u - k * v, z + k * u + c * v) for u, v in outer + inner]
    s.slab(ring, y - thick / 2, y + thick / 2)


def star(s, at, r, thick):
    x, y, z = at
    ring = [(x + (r if i % 2 == 0 else 0.46 * r) * math.sin(i * math.pi / 5), z + (r if i % 2 == 0 else 0.46 * r) * math.cos(i * math.pi / 5)) for i in range(10)]
    s.slab(ring[::-1], y - thick / 2, y + thick / 2)
