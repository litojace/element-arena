"""What the portholes look out on: a nebula and stars behind each, the ocean
world under its clouds, the ringed giant, its moon, and another moon in the
little one. The worlds are painted with their own day and night, the sun to
the upper left."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING
from kit import linear
from mathutils import Matrix, Vector, noise
from pictures import places
from room import on_wall

from . import palette as P

_PLACES = places("space")
BACK = -60.0  # the nebula stands so far past the wall
NEAR = -32.0  # and the worlds so far: little, for the Lobby lays its own over the glass
FLAT = 0.08
SUN = np.array((-0.52, -0.62, 0.59))
NEBULAE = {"world": ("#ff7fc0", "#6a62ff"), "ringed": ("#4fd6c8", "#8a56ff"), "moon": ("#ffb76a", "#5a86ff")}
DEEP = "#0c0e2b"


def _mix(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[:, None]


def _tone(colour):
    return np.array(linear(colour)[:3])


def _fbm(points, scale, seed, octaves=5):
    off = Vector((seed * 7.1, seed * 3.3, seed * 1.7))
    return np.array([noise.fractal(Vector(p) * scale + off, 1.0, 2.0, octaves) for p in points])


def _stand(name, place, out, co, faces, tint, index=THING, turn=None):
    """A mesh in drawing units about `place`, in its own light."""
    m = on_wall(name, place["x"], place["y"], out=out).m
    # Flat as a coin seen from the side: a ball this far off the axis would show as an egg.
    m = m @ Matrix.Scale(FLAT, 4, Vector((0, 1, 0)))
    if turn is not None:
        m = m @ turn
    co = np.array([m @ Vector(p) for p in co])
    return kit.stand(kit.raw_mesh(name, co, faces, P.own_light(), tint), (0, 0, 0), index=index)


def _ball(n=420):
    """A unit ball's points and faces."""
    half = n // 2
    lat, lon = np.meshgrid(np.linspace(-math.pi / 2, math.pi / 2, half + 1), np.linspace(0, math.tau, n, endpoint=False), indexing="ij")
    co = np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(half), np.arange(n), indexing="ij")
    at = lambda a, b: (a * n + b % n).ravel()
    return co, np.stack([at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], -1)


def _day(co, tint, night="#1b2260", keep=0.18):
    """Lit from the sun's side, blue-dark on the other."""
    lit = np.clip((co @ SUN + 0.18) / 0.75, 0, 1)
    lit = lit * lit * (3 - 2 * lit)
    return _mix(tint * keep + _tone(night) * 0.55, tint * 1.02, lit)


# ------------------------------------------------------- behind the portholes
def nebula(port):
    """Two soft clouds of colour over the dark, and stars, a few of them big."""
    r = port["r"] * 1.35
    n = 150
    x, z = np.meshgrid(np.linspace(-r, r, n), np.linspace(-r, r, n))
    co = np.stack([x.ravel(), np.zeros(n * n), z.ravel()], -1)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1), indexing="ij")
    at = (i * n + j).ravel()
    faces = np.stack([at, at + 1, at + n + 1, at + n], -1)
    a, b = (_tone(c) for c in NEBULAE[port["id"]])
    seed = port["x"] * 0.01
    wisps = lambda s: np.clip(_fbm(co / r, 1.5, seed + s) * 0.9 + 0.30, 0, 1)
    tint = _mix(np.tile(_tone(DEEP), (n * n, 1)), a, wisps(1) ** 2 * 0.55)
    tint = _mix(tint, b, wisps(5) ** 2 * 0.60)
    _stand("nebula", port, BACK, co, faces, tint, index=LITTLE)
    s = on_wall("stars", port["x"], port["y"], out=BACK + 3)
    rnd = np.random.default_rng(int(port["x"]))
    for k in range(round(port["r"] * 0.55)):
        q, turn = r * 0.95 * math.sqrt(rnd.random()), rnd.uniform(0, math.tau)
        big = 0.55 + 1.3 * rnd.random() ** 5
        s.use(P.shining(("#ffffff", "#ffe9bd", "#cfe2ff")[int(rnd.integers(3))], 1.4))
        s.ball((q * math.cos(turn), 0, q * math.sin(turn)), big, n=2)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def far_moon():
    """Hangs in the little porthole."""
    port = next(p for p in _PLACES["ports"] if p["id"] == "moon")
    _moon("far-moon", {"x": port["x"] + 12, "y": port["y"] + 4}, 27.0, 4)


# ------------------------------------------------------------------ the worlds
def world():
    co, faces = _ball()
    turn = np.array(Matrix.Rotation(0.35, 3, "Y"))  # its poles lean
    on = co @ turn
    height = _fbm(on, 1.25, 3.0) + 0.10 * np.abs(on[:, 2])
    dry = _fbm(on, 2.1, 9.0)
    tint = _mix(np.tile(_tone("#2f86cf"), (len(co), 1)), _tone("#55c0e8"), (height + 0.16) / 0.20)
    land = _mix(np.tile(_tone("#58b25c"), (len(co), 1)), _tone("#dcc07c"), (dry - 0.02) / 0.22)
    land = _mix(land, _tone("#8a9a62"), (height - 0.34) / 0.2)
    tint = _mix(tint, _tone("#f0e2b4"), (height - 0.045) / 0.015)
    tint = _mix(tint, land, (height - 0.075) / 0.015)
    tint = _mix(tint, _tone("#f7fbff"), (np.abs(on[:, 2]) + 0.16 * dry - 0.86) / 0.03)
    tint = _day(co, tint)
    edge = 1 + co[:, 1]  # 0 in the middle, toward 1 at the limb
    tint = _mix(tint, _tone("#9fdcff"), (edge - 0.55) * 1.1 * np.clip(co @ SUN + 0.5, 0, 1))
    at = _PLACES["world"]
    _stand("world", at, NEAR, co * at["r"], faces, tint)


def clouds():
    """One turn of them is as wide as the picture, so they follow themselves
    round without a seam."""
    at, window = _PLACES["world"], _PLACES["pictures"]["clouds"]
    s = on_wall("clouds", at["x"], at["y"], out=NEAR + 100)
    s.use(P.shining("#f4fbff", 0.95))
    rnd = np.random.default_rng(6)
    for x, z, long in ((-52, 40, 34), (22, 50, 26), (-14, 14, 44), (52, 6, 30), (-46, -24, 30), (20, -32, 42), (66, -50, 24), (-60, -58, 20)):
        for k in range(6):  # flat below, in heaps above
            t = (k + 0.5) / 6 * 2 - 1
            puff = (1 - t * t) * 3.6 + rnd.uniform(1.6, 3.0)
            for turn in (-1, 0, 1):
                s.ball((x + t * long * 0.5 + turn * window["w"], 0, z + puff * 0.45), 1, (puff * 1.7, 1.2, puff * 0.72), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def ringed():
    at = _PLACES["ringed"]
    lean = Matrix.Rotation(math.radians(-14), 4, "Y") @ Matrix.Rotation(math.radians(17), 4, "X")
    back = np.array(lean.to_3x3())
    co, faces = _ball()
    bands = co[:, 2] + 0.025 * _fbm(co * np.array((1, 1, 3)), 2.2, 2.0)
    stops = (-1, -0.72, -0.5, -0.30, -0.12, 0.06, 0.2, 0.42, 0.62, 1)
    tones = ("#b47a43", "#d99f57", "#f2cb85", "#c98a4b", "#f6dda6", "#e3a75a", "#f8e6bb", "#d2934f", "#edc27a", "#b98049")
    rgb = np.array([_tone(c) for c in tones])
    tint = np.stack([np.interp(bands, stops, rgb[:, k]) for k in range(3)], -1)
    spot = np.hypot((co[:, 0] - 0.34) / 0.20, (co[:, 2] + 0.22) / 0.09)
    tint = _mix(tint, _tone("#b9553c"), np.where(co[:, 1] < 0, (1.05 - spot) / 0.25, 0))
    tint = _day(co @ back.T, tint, "#4a2a5c", 0.22)
    _stand("ringed", at, NEAR, co * at["r"], faces, tint, turn=lean)
    # Its rings: three bands with gaps, in the planet's shade where it stands before the sun.
    n, m = 240, 28
    for a, b, tone, deep in ((1.28, 1.48, "#d9c19a", "#bfa27c"), (1.53, 1.80, "#f7ead0", "#dcc6a0"), (1.85, 1.95, "#cdb28b", "#b89a74")):
        q, turn = np.meshgrid(np.linspace(a, b, m), np.linspace(0, math.tau, n, endpoint=False), indexing="ij")
        flat = np.stack([q * np.cos(turn), q * np.sin(turn), np.zeros_like(q)], -1).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing="ij")
        ring = lambda u, v: (u * n + v % n).ravel()
        tint = _mix(np.tile(_tone(tone), (len(flat), 1)), _tone(deep), 0.5 + 0.5 * np.sin(q.ravel() * 90))
        seen = flat @ back.T
        along = seen @ SUN
        off = np.linalg.norm(seen - along[:, None] * SUN, axis=1)
        tint = _mix(tint, _tone("#3c2a5a"), np.where(along < 0, (1.06 - off) / 0.10, 0) * 0.85)
        _stand("ring", at, NEAR, flat * at["r"], np.stack([ring(i, j), ring(i, j + 1), ring(i + 1, j + 1), ring(i + 1, j)], -1), tint, turn=lean)


def _moon(name, at, r, seed):
    co, faces = _ball(360)
    tint = _mix(np.tile(_tone("#d9d4dc"), (len(co), 1)), _tone("#b7b0c0"), _fbm(co, 1.8, seed) * 2 + 0.3)
    for x, z, q in ((-0.35, 0.30, 0.24), (0.30, -0.25, 0.30), (0.42, 0.42, 0.14), (-0.42, -0.42, 0.17), (0.02, 0.10, 0.12)):
        far = np.hypot(co[:, 0] - x, co[:, 2] - z) / q
        tint = _mix(tint, _tone("#98909f"), np.where(co[:, 1] < 0, (1 - far) / 0.2, 0))
    _stand(name, at, NEAR, co * r, faces, _day(co, tint, "#2a2a5c", 0.20))


def moon():
    """It goes round the giant, in the Lobby."""
    window = _PLACES["pictures"]["moon"]
    _moon("moon", {"x": window["x"] + window["w"] / 2, "y": window["y"] + window["h"] / 2}, 12.0, 8)


def build():
    """What stays where it is."""
    for port in _PLACES["ports"]:
        nebula(port)
    far_moon()
