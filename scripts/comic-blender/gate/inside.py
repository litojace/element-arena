"""Behind the gate: a vaulted passage of the wall's own stones, dark, and far
down it the arena's sand in the sun."""
import math

import bpy
import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import PAVING, THING
from stonework import any_stone, courses, mortar, voussoirs

from .plan import ARCH_X, DEEP, HALF, SPRING, WALL

LONG, RIBS = 9.0, 7
OUT, OUT_SPRING = 0.78, 0.95  # the way out: half as wide, where its arch springs
# The arena beyond, in the sun: sand, the south wall, rows of seats, the sky.
BEYOND = (("#f3d49a", 0.42), ("#cfa876", 0.40), ("#e6c691", 0.09), ("#c39c6c", 0.09), ("#ebcd9a", 0.09), ("#cba577", 0.09), ("#f3e6cf", 2.0))


def ring(half, spring, y, n=22):
    arc = [(ARCH_X - half * math.cos(math.pi * i / n), y, spring + half * math.sin(math.pi * i / n)) for i in range(n + 1)]
    return [(ARCH_X - half, y, z) for z in np.linspace(0, spring, 7)[:-1]] + arc + [(ARCH_X + half, y, z) for z in np.linspace(spring, 0, 7)[1:]]


def build(camera, look_only=False):
    s = kit.Shape("passage", 6)
    near = WALL + DEEP
    half, spring = HALF + 0.25, SPRING + 0.1
    long = LONG / (RIBS * 2)
    s.use(mortar())
    s.sheet([ring(half + 0.02, spring, y) for y in (near, near + LONG)], smooth=False)
    for j in range(RIBS * 2):  # rings of single stones, now and then a rib
        y0, y1 = near + j * long + 0.012, near + (j + 1) * long - 0.012
        rib = j % 4 == 3
        inner = half - (0.11 if rib else s.rnd.uniform(0, 0.015))
        a, b = ring(inner, spring, y0), ring(inner, spring, y1)
        gap = lambda p, q, k: tuple(p[i] + (q[i] - p[i]) * k for i in range(3))
        for i in range(len(a) - 1):
            s.use(any_stone(s, 0.4)).sheet([[gap(a[i], a[i + 1], 0.05), gap(a[i], a[i + 1], 0.95)], [gap(b[i], b[i + 1], 0.05), gap(b[i], b[i + 1], 0.95)]], smooth=False)
        if rib:
            s.sheet([a, ring(half + 0.02, spring, y0)], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    f = kit.Shape("passage-floor", 7)
    y = near - 0.6
    while y < near + LONG:
        for i in range(7):
            w = 2 * half / 7
            f.use(any_stone(f, 0.5)).box((ARCH_X - half + (i + 0.5) * w, y + 0.22, -0.02 + f.rnd.uniform(-0.006, 0.006)), (w - 0.02, 0.42, 0.06), 0.012)
        y += 0.44
    kit.stand(f.mesh(), (0, 0, 0), index=PAVING)
    # its end wall, a smaller arch in it, and the sunlit arena beyond
    w = kit.Shape("passage-end", 8)
    far = near + LONG - 0.05

    def way_out(z):
        r = OUT + 0.2
        if z > OUT_SPRING + r:
            return None
        wide = r if z < OUT_SPRING else math.sqrt(r * r - (z - OUT_SPRING) ** 2)
        return ARCH_X - wide, ARCH_X + wide

    courses(w, ARCH_X - half, ARCH_X + half, 0.0, spring + half, far, block=(0.36, 0.17), cut=way_out, old=lambda x, z: 0.5)
    behind = far + 0.10
    w.use(mortar()).sheet([ring(half, spring, behind), ring(OUT + 0.08, OUT_SPRING, behind)], smooth=False)
    voussoirs(w, ARCH_X, OUT_SPRING, OUT, far, band=0.22, n=13, deep=0.3)
    kit.stand(w.mesh(), (0, 0, 0), index=THING)
    end = kit.Shape("arena-light", 1)
    tall = 0.0
    for n, (colour, high) in enumerate(BEYOND):
        end.use(kit.painted(f"arena-light{n}", colour, glow=0.75, mottle=0.08, worn=0))
        end.sheet([[(ARCH_X - 4, near + LONG + 0.4, z), (ARCH_X + 4, near + LONG + 0.4, z)] for z in (tall - 0.02, tall + high)])
        tall += high
    kit.stand(end.mesh(), (0, 0, 0), index=0)
    # the arena's daylight falls in from its far end, a little of ours from here
    for y, power, colour, turn in ((near + LONG - 0.35, 26, "#ffd7a0", 0.0), (near - 0.8, 9, "#ffe9cc", math.pi)):
        lamp = bpy.data.lights.new("day", "AREA")
        lamp.shape, lamp.size, lamp.size_y, lamp.energy, lamp.color = "RECTANGLE", 2.4, 2.2, power, kit.linear(colour)[:3]
        o = bpy.data.objects.new("day", lamp)
        o.location, o.rotation_euler = (ARCH_X, y, 1.3), (-math.pi / 2 if not turn else math.pi / 2, 0, 0)
        bpy.context.scene.collection.objects.link(o)
        o.visible_camera = False
    model.sky(strength=0.03)
    return camera
