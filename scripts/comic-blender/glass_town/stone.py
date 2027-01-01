"""The town's marble: its cream and rose paving with seams of gold, the columns
of its avenue and what they carry."""
import trailkit  # noqa: F401
import bpy
import kit
import marblework
from kinds import LITTLE, THING
from kit import Shape
from promenade.props import gilt

import promenade_plan as plan

BAND = 76       # the runway's inlaid border, in ground units


def veined(col, second, vein="#a08a78", much=0.55, size=1.15):
    """Polished marble: long soft veins wandering through it."""
    name = f"veined {col} {vein} {much} {size}"
    if name in kit.MATERIALS:
        return kit.MATERIALS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    one = n.add("ObjectInfo").outputs["Random"]
    cloud = n.add("TexNoise", {"Vector": at, "Scale": 1.1 * size, "Detail": 4, "Distortion": 0.6}).outputs[0]
    body = n.blend(kit.linear(col), kit.linear(second), n.ramp(cloud, 0.36, 0.66, 0, 1))
    bent = n.add("TexNoise", {"Vector": at, "Scale": 0.95 * size, "Detail": 6, "Roughness": 0.55, "Distortion": 1.1}).outputs[0]
    # a vein runs where the noise crosses its middle, broken here and there
    off = n.math("ABSOLUTE", n.math("SUBTRACT", bent, 0.5))
    line = n.math("MULTIPLY", n.ramp(off, 0.0, 0.011, 1, 0), n.ramp(cloud, 0.42, 0.60, 0.1, 1))
    n.set("Base Color", n.blend(body, kit.linear(vein), n.math("MULTIPLY", line, much)))
    n.set("Roughness", 0.45)
    n.set("Specular IOR Level", 0.25)
    kit.MATERIALS[name] = m
    return m


def cream():
    return [veined(c, "#fbf2e0", much=0.42) for c in ("#ecdfc6", "#f1e6d0", "#e8dabe")]


def rose():
    return [veined(c, "#f6ded0", "#a87a68", 0.45) for c in ("#e6bfa9", "#e0b49c", "#eac8b4")]


def _seam(x0, x1, y0, y1):
    s = Shape("seams").use(veined("#cfa04c", "#e8c678", much=0.0))
    s.sheet([[(x0, y0, -0.001), (x1, y0, -0.001)], [(x0, y1, -0.001), (x1, y1, -0.001)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def slabs(s, x0, x1, count, y0, y1, long, stones, seam=0.030):
    """Slabs laid true, seams of gold between them."""
    wide, y, j = (x1 - x0) / count, y0, 0
    while y < y1:
        for i in range(count):
            a, b = x0 + i * wide + seam / 2, x0 + (i + 1) * wide - seam / 2
            s.use(stones[(i * 2 + j * 3 + (i * j) % 2) % len(stones)])
            s.add([(a, y + seam / 2, 0), (b, y + seam / 2, 0), (b, y + long - seam / 2, 0), (a, y + long - seam / 2, 0)], [(0, 1, 2, 3)])
        y, j = y + long, j + 1


def pavement(d0=520, d1=plan.END, edge=plan.EDGE, slab=340, runway=plan.RUNWAY):
    """The boulevard's marble: rose down the middle between inlaid bands."""
    u = plan.UNIT
    y0, y1 = plan.at(0, d0)[1], plan.at(0, d1)[1]
    _seam(-edge / u, edge / u, y0, y1)
    s = Shape("paving", 3)
    inner, outer, long = runway / u, (runway + BAND) / u, slab / u * plan.DEEP
    slabs(s, -inner, inner, 3, y0, y1, long, rose())
    for side in (-1, 1):
        a, b = sorted((side * outer, side * edge / u))
        slabs(s, a, b, 3, y0, y1, long, cream())
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    bands(inner, outer, y0, y1)


def bands(inner, outer, y0, y1):
    """A border of brown marble either side, a pale lozenge every step of it."""
    s = Shape("bands", 5)
    dark, pale = veined("#b98a72", "#cba08a", much=0.2), veined("#fbf2e2", "#ffffff", much=0.1)
    long, seam = 1.05, 0.02
    for side in (-1, 1):
        mid, half = side * (inner + outer) / 2, (outer - inner) / 2 - seam
        s.use(dark).add([(mid - half, y0, 0), (mid + half, y0, 0), (mid + half, y1, 0), (mid - half, y1, 0)], [(0, 1, 2, 3)])
        y = y0
        while y < y1:
            c, w, h = y + long / 2, half * 0.52, long * 0.27
            s.use(pale).add([(mid, c - h, 0.003), (mid + w, c, 0.003), (mid, c + h, 0.003), (mid - w, c, 0.003)], [(0, 1, 2, 3)])
            y += long
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def polished(n=0):
    return veined(("#f0e5d2", "#e9dcc6", "#f6eee0")[n % 3], "#fffaf2", "#8f8078", 0.40, 1.5)


def column(x, d, tall=plan.TALL, r=62, seed=1):
    px, py, _ = plan.at(x, d)
    return pillar((px, py, 0), r / plan.UNIT, tall / plan.UNIT, seed)


def pillar(at, r, tall, seed=1, flutes=18):
    """A fluted column with its gilt rings, wherever it stands."""
    s = Shape("column", seed)
    marblework.column(s, 0, 0, 0, r, tall, polished, flutes=flutes)
    s.use(polished(0)).box((0, 0, tall - 0.085), (2.3 * r, 2.3 * r, 0.05), 0.004)   # its neck, up to the slab on its head
    s.use(gilt())
    for wide, up in ((1.10, 0.115), (0.90, tall - 0.175)):
        s.lathe([(wide * r, up), ((wide + 0.06) * r, up + 0.015), (wide * r, up + 0.035)], 48, close=False)
    return kit.stand(s.mesh(), at, index=THING)


def avenue(ends=plan.COLONNADE, d0=700):
    """Both lines of columns and the beam over each."""
    for i, d in enumerate(ends):
        for side in (-1, 1):
            column(side * plan.COLUMNS, d, seed=i)
    for side in (-1, 1):
        beam(side * plan.COLUMNS, d0, plan.END, plan.TALL)


def beam(x, d0, d1, tall):
    """What a line of columns carries, a gilt line along it."""
    u = plan.UNIT
    (x, y0, z), (_, y1, _) = plan.at(x, d0, tall), plan.at(x, d1)
    s = Shape("beam", x)
    s.use(polished(0)).box((x, (y0 + y1) / 2, z + 48 / u), (0.36, y1 - y0, 96 / u), 0.012)
    s.use(polished(1)).box((x, (y0 + y1) / 2, z + 88 / u), (0.44, y1 - y0, 22 / u), 0.010)
    s.use(gilt()).box((x, (y0 + y1) / 2, z + 26 / u), (0.375, y1 - y0, 10 / u), 0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
