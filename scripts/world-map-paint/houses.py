"""The map's small houses, in each land's own style: pitched roofs laid in
courses, eaves, doors, chimneys. Each builder returns one mesh whose front
door looks at the camera (-y); turn it a little when it is placed, so both
slopes of its roof show.
"""
import math

from kit import NS, barrel, box, cyl, made, mat, ring, solid, tube


def shade(col, k):
    """A hex colour, darker (k < 1) or lighter."""
    return "#" + "".join("%02x" % min(255, round(int(col[i:i + 2], 16) * k)) for i in (1, 3, 5))


def slab(a, b, c, d, thick, m):
    """A thin board over the four corners a, b, c, d (z up)."""
    top = [(x, y, z + thick) for x, y, z in (a, b, c, d)]
    return solid([a, b, c, d, *top], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)


def tiled(w, d, rise, z, m, trim, over=0.1, courses=4, y=0.0):
    """A gable roof, its ridge along y, laid in overlapping courses."""
    a, b = w / 2 + over, d / 2 + over
    drop = over * rise / (w / 2)
    for sg in (-1, 1):
        for i in range(courses):
            u0, u1 = i / courses, (i + 1.18) / courses if i < courses - 1 else 1.0
            x0, x1 = sg * a * (1 - u0), sg * a * (1 - u1)
            z0, z1 = z - drop + (rise + drop) * u0, z - drop + (rise + drop) * u1
            q = [(x0, y - b, z0 + 0.012), (x0, y + b, z0 + 0.012), (x1, y + b, z1), (x1, y - b, z1)]
            slab(*(q if sg < 0 else q[::-1]), 0.03, m[(i + (sg > 0)) % len(m)])
        # the boards along the gable's two edges
        tube([(sg * a, y - b, z - drop + 0.02), (0, y - b, z + rise + 0.03)], 0.02, trim)
    tube([(0, y - b - 0.01, z + rise + 0.035), (0, y + b + 0.01, z + rise + 0.035)], 0.026, trim)


def gable_wall(w, y, rise, z, m):
    """The wall's triangle under the roof, on the face at y."""
    solid([(-w / 2, y - 0.01, z), (w / 2, y - 0.01, z), (0, y - 0.01, z + rise), (-w / 2, y + 0.01, z), (w / 2, y + 0.01, z), (0, y + 0.01, z + rise)],
          [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], m)


def pane(x, y, z, w, h, lit, frame):
    box((x, y, z), (w + 0.045, 0.025, h + 0.045), frame)
    box((x, y - 0.012, z), (w, 0.025, h), lit)
    box((x, y - 0.026, z), (0.012, 0.012, h), frame)


def side_pane(x, y, z, w, h, lit, frame):
    sg = 1 if x > 0 else -1
    box((x, y, z), (0.025, w + 0.045, h + 0.045), frame)
    box((x + sg * 0.012, y, z), (0.025, w, h), lit)


def door(x, y, w, h, m, frame):
    box((x, y, h / 2), (w + 0.05, 0.03, h + 0.03), frame)
    box((x, y - 0.014, h / 2), (w, 0.03, h - 0.01), m)
    box((x, y - 0.07, 0.015), (w + 0.09, 0.12, 0.03), mat("sill", "#cdbb9c"))


def chimney(x, y, z, h, m=None):
    box((x, y, z + h / 2), (0.1, 0.1, h), m or mat("brick", "#a5695a"))
    box((x, y, z + h), (0.13, 0.13, 0.03), mat("brick-cap", "#d2b7a2"))


def body(w, d, h, wall, foot="#b9a68c"):
    box((0, 0, h / 2), (w, d, h), wall)
    box((0, 0, 0.03), (w + 0.05, d + 0.05, 0.06), mat("foot-" + foot, foot))


def cottage(name, wall, roof, lit, w=0.5, d=0.54, h=0.34, rise=0.34, wing=False, dormer=False, stack=True, trim="#fff3da", leaf="#8a5a3a"):
    """A gabled house; `wing` adds a lower one across its side."""
    def build():
        mw, mt = mat("w-" + wall, wall), mat("tr-" + trim, trim)
        mr = (mat("r-" + roof, roof, 0.7), mat("r2-" + roof, shade(roof, 0.86), 0.7))
        body(w, d, h, mw)
        gable_wall(w, -d / 2, rise, h, mw)
        gable_wall(w, d / 2, rise, h, mw)
        tiled(w, d, rise, h, mr, mt)
        door(-w * 0.16, -d / 2 - 0.005, 0.12, 0.23, mat("leaf-" + leaf, leaf), mt)
        pane(w * 0.24, -d / 2 - 0.01, h * 0.58, 0.1, 0.12, lit, mt)
        pane(0, -d / 2 - 0.012, h + rise * 0.36, 0.09, 0.1, lit, mt)
        for sg in (-1, 1):
            side_pane(sg * (w / 2 + 0.005), 0.0, h * 0.55, 0.12, 0.12, lit, mt)
        if stack:
            chimney(w * 0.25, d * 0.2, h + rise * 0.3, 0.36)
        if wing:
            ww, wd, wh = 0.38, 0.3, h * 0.8
            x = w / 2 + ww / 2 - 0.02
            box((x, 0.06, wh / 2), (ww, wd, wh), mw)
            v = [(w / 2 - 0.05, 0.06 - wd / 2 - 0.08, wh - 0.04), (x + ww / 2 + 0.08, 0.06 - wd / 2 - 0.08, wh - 0.04), (x + ww / 2 + 0.08, 0.06, wh + 0.2), (w / 2 - 0.1, 0.06, wh + 0.2)]
            slab(*v, 0.03, mr[0])
            slab((v[3][0], 0.06, wh + 0.2), (v[2][0], 0.06, wh + 0.2), (v[1][0], 0.06 + wd / 2 + 0.08, wh - 0.04), (v[0][0], 0.06 + wd / 2 + 0.08, wh - 0.04), 0.03, mr[1])
            solid([(x + ww / 2, 0.06 - wd / 2, wh), (x + ww / 2, 0.06 + wd / 2, wh), (x + ww / 2, 0.06, wh + 0.2)], [(0, 1, 2)], mw)
            pane(x + 0.02, 0.06 - wd / 2 - 0.01, wh * 0.55, 0.12, 0.11, lit, mt)
        if dormer:
            for sg in (-1, 1):
                x = sg * w * 0.33
                box((x, -0.02, h + rise * 0.48), (0.15, 0.13, 0.15), mw)
                side_pane(x + sg * 0.078, -0.02, h + rise * 0.48, 0.07, 0.08, lit, mt)
                box((x + sg * 0.02, -0.02, h + rise * 0.48 + 0.095), (0.2, 0.18, 0.03), mr[1])
    build.__name__ = name
    return made(build)


def round_house(name, wall, roof, lit, r=0.24, h=0.5, rise=0.46, trim="#fff3da"):
    """A little tower under a pointed roof."""
    def build():
        mw, mt = mat("w-" + wall, wall), mat("tr-" + trim, trim)
        cyl(r + 0.03, 0.06, 0, mat("foot-round", "#b9a68c"), n=20)
        cyl(r, h, 0, mw, n=20)
        for i in range(3):
            q = r * 1.42 * (1 - i / 3)
            cyl(q, rise / 3 + 0.02, h - 0.02 + rise * i / 3, mat("r-" + roof, roof, 0.7) if i % 2 == 0 else mat("r2-" + roof, shade(roof, 0.86), 0.7), r2=q - r * 1.42 / 3 * 0.9, n=20)
        ring(r * 1.40, 0.014, h - 0.015, mt)
        NS["sph"]((0, 0, h + rise + 0.03), 0.035, mt, 1, 2)
        door(0, -r + 0.0, 0.12, 0.23, mat("leaf-#8a5a3a", "#8a5a3a"), mt)
        pane(0, -r - 0.0, h * 0.78, 0.08, 0.09, lit, mt)
    build.__name__ = name
    return made(build)


def hall(name, wall, roof, lit, w=0.86, d=0.46, h=0.36, trim="#f6eefc"):
    """The Promenade's: a long house, a hipped roof, a pediment over the door."""
    def build():
        mw, mt, mr = mat("w-" + wall, wall), mat("tr-" + trim, trim), mat("r-" + roof, roof, 0.55)
        body(w, d, h, mw, "#d9cbea")
        a, b, k = w / 2 + 0.08, d / 2 + 0.08, w * 0.24
        for z0, z1, s0, s1 in ((h, h + 0.14, 1.0, 0.62), (h + 0.13, h + 0.27, 0.66, 0.2)):
            def corners(s, z):
                return [(-k - (a - k) * s, -b * s, z), (k + (a - k) * s, -b * s, z), (k + (a - k) * s, b * s, z), (-k - (a - k) * s, b * s, z)]
            solid(corners(s0, z0) + corners(s1, z1), [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], mr)
        box((0, 0, h), (w + 0.18, d + 0.18, 0.03), mt)
        box((0, -d / 2 - 0.04, h * 0.5), (0.26, 0.1, h), mt)
        solid([(-0.17, -d / 2 - 0.12, h), (0.17, -d / 2 - 0.12, h), (0, -d / 2 - 0.12, h + 0.14), (-0.17, -d / 2 + 0.1, h), (0.17, -d / 2 + 0.1, h), (0, -d / 2 + 0.1, h + 0.14)],
              [(0, 1, 2), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], mt)
        door(0, -d / 2 - 0.095, 0.12, 0.24, mat("leaf-prism", "#8f7fd0"), mt)
        for x in (-0.33, -0.21, 0.21, 0.33):
            pane(x, -d / 2 - 0.01, h * 0.55, 0.06, 0.16, lit, mt)
    build.__name__ = name
    return made(build)


def workshop(name, wall, roof, lit, w=0.5, d=0.56, h=0.4, tank=False):
    """The Coilworks': a round tin roof in ribs, a porthole, a bent flue."""
    def build():
        mw, tin, cop = mat("w-" + wall, wall), mat("r-" + roof, roof, 0.45, 0.25), mat("coil-copper", "#d9854e", 0.35, 0.6)
        body(w, d, h, mw, "#4a566f")
        turned = barrel(d, w, w * 0.42, h, tin, 0.07)
        turned.rotation_euler = (0, 0, math.pi / 2)
        a = w / 2 + 0.085
        for y in (-d / 2 - 0.06, -d * 0.17, d * 0.17, d / 2 + 0.06):
            tube([(a * math.cos(i * math.pi / 10), y, h + (w * 0.42 + 0.015) * math.sin(i * math.pi / 10)) for i in range(11)], 0.02, mat("rib-" + roof, shade(roof, 0.72), 0.45, 0.25))
        door(-0.09, -d / 2 - 0.005, 0.14, 0.26, mat("leaf-tin", "#c98a4a", 0.5, 0.3), mat("tr-tin", "#c9d3e6"))
        ring(0.07, 0.016, h + 0.07, cop, (0, -d / 2 - 0.075), (math.pi / 2, 0, 0))
        port = NS["sph"]((0, -d / 2 - 0.06, h + 0.07), 0.062, lit, 1, 2)
        port.scale = (1, 0.35, 1)
        pane(0.14, -d / 2 - 0.01, h * 0.6, 0.09, 0.11, lit, mat("tr-tin", "#c9d3e6"))
        x = w * 0.3
        tube([(x, 0.12, h), (x, 0.12, h + 0.42), (x + 0.1, 0.12, h + 0.48)], 0.036, cop)
        if tank:
            for q in ((-0.42, -0.1), (-0.58, -0.1), (-0.42, 0.1), (-0.58, 0.1)):
                cyl(0.014, 0.3, 0, mat("post", "#4c4468"), n=6, loc=q)
            cyl(0.14, 0.26, 0.3, mat("tank", "#8fa0c0", 0.4, 0.3), n=16, loc=(-0.5, 0))
            cyl(0.16, 0.1, 0.56, cop, r2=0.01, n=16, loc=(-0.5, 0))
            ring(0.142, 0.012, 0.42, cop, (-0.5, 0))
    build.__name__ = name
    return made(build)
