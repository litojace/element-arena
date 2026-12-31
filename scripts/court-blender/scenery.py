"""Sandstorm Canyon round its court: the cliffs behind, buttes on both sides,
the ledge in front, and the few things people and plants left there. Nothing
that stands up lies inside the court but its cover."""
import math

import tools  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING
from noise import mix, rgb, smooth

import cliffs
import cover
import rock
import sand
import world_noise as wn
from peaks import props as desert
from vale import built, props as vale

# The canyon's plan, in Blender units: the court is x 0..16, y 0..13.85.
WALL_FOOT, WALL_TOP = 13.98, 1.32
SHELF, SECOND_TOP = 15.7, 2.75
LEDGE, DROP = -1.62, 1.15
# Dried mud, out of the way of the middle and the two bands: (px, py, radius).
PANS = ((150, 95, 130), (1450, 805, 130), (1420, 110, 105), (180, 800, 105), (800, 845, 100), (800, 60, 95),
        (-330, 420, 190), (1950, 520, 200), (-520, 860, 170), (2130, 180, 150))
# Buttes past the sides: (x, y, radius, height), foot on the sand.
BUTTES = ((-2.55, 9.6, 1.05, 1.9), (-5.2, 11.2, 1.7, 2.7), (-4.9, 5.4, 1.15, 1.5), (-7.2, 2.0, 1.3, 1.9), (-2.1, 3.1, 0.52, 0.62), (-2.9, 1.0, 0.66, 0.80),
          (-3.6, -7.6, 1.2, 1.1), (1.9, -5.7, 0.55, 0.40), (4.6, -9.8, 1.5, 1.4), (9.4, -6.6, 0.70, 0.55), (13.2, -10.4, 1.2, 1.2), (18.6, -7.2, 1.3, 1.2),
          (18.4, 10.2, 0.95, 1.7), (20.9, 11.4, 1.6, 2.8), (18.1, 5.6, 0.60, 0.72), (20.6, 5.0, 1.25, 1.7), (22.9, 1.6, 1.4, 2.0), (18.7, 0.9, 0.70, 0.85))
CACTI = ((-1.35, 12.3, 0.86), (-1.6, 6.5, 0.70), (17.5, 12.4, 0.92), (17.35, 7.9, 0.66), (-3.6, 7.6, 0.8), (19.6, 2.9, 0.82), (17.2, 3.2, 0.55))
SHELF_CACTI = ((2.3, 0.8), (6.9, 0.62), (11.2, 0.86), (14.3, 0.6), (-3.0, 0.8), (19.2, 0.8))


def ledge_line(xs):
    return cliffs.edge(np.asarray(xs, np.float32), LEDGE - 0.8, 0.8, 71, 3.0)


def shelf(lens):
    """How the sand meets the cliffs: banked against the back wall, and
    falling away past the ledge in front."""
    def bend(px, py, z, colour):
        y = lens.y_at(py)
        heap = smooth(WALL_FOOT - 0.42, WALL_FOOT + 0.1, y + (wn.at(px, py, 60, 91) - 0.5) * 0.22)
        z = z + heap * 0.13
        line = np.interp(px[0], np.linspace(-900, 2500, 1200), ledge_line(np.linspace(-9, 25, 1200)))
        below = smooth(0, 0.12, line[None] - y + 0.56)
        colour = mix(colour, rgb("#c7a27c"), below * 0.5)
        return z - below * DROP, colour
    return bend


def scattered(floor, count, seed):
    """Pebbles on the sand: many past the edge, some along it, hardly any
    where people fight."""
    r, spots = np.random.default_rng(seed), []
    w, h = floor.plan["width"], floor.plan["height"]
    taken = [(b["x"] - 10, b["y"] - 10, b["x"] + b["w"] + 10, b["y"] + b["h"] + 10) for b in floor.plan["blocks"]]
    while len(spots) < count:
        px, py = r.uniform(-790, 2390), r.uniform(-4, 1010)
        out = sand.outside(px, py, w, h)
        if r.random() > (0.55 if out > 0 else 0.55 * math.exp(out / 45) + 0.012) or any(a < px < c and b < py < d for a, b, c, d in taken):
            continue
        size = r.uniform(0.016, 0.034) * (1.0 if out < 0 else r.uniform(1, 2.2))
        x, y = floor.lens.spot(px, py)
        if y > ledge_line([x, x + 0.1])[0] + 0.25:
            spots.append((x, y, floor.height(x, y) - size * 0.2, size))
    return spots


def fallen(floor):
    """What has come down from the back wall, in heaps at its foot: a big one
    or two with their crumbs before them."""
    r, spots = np.random.default_rng(12), []
    for x in np.arange(-7.2, 23.5, 1.9):
        x += r.uniform(-0.7, 0.7)
        for k in range(r.integers(2, 6)):
            size = r.uniform(0.09, 0.15) if k == 0 else r.uniform(0.03, 0.075)
            sx, sy = x + r.normal(0, 0.22) * (k > 0), WALL_FOOT + (0.02 if k == 0 else -abs(r.normal(0.06, 0.12)))
            spots.append((sx, sy, floor.height(sx, sy) - size * 0.15, size))
    return spots


def plants(floor):
    tufts = [desert.tuft(k) for k in range(4)]
    r, w, h = np.random.default_rng(23), floor.plan["width"], floor.plan["height"]
    put = 0
    while put < 90:
        px, py = r.uniform(-790, 2390), r.uniform(6, 985)
        if not 14 < sand.outside(px, py, w, h) and r.random() > 0.05 or -60 < sand.outside(px, py, w, h) < 14 and py > h - 60:
            continue
        if sand.outside(px, py, w, h) < -26:
            continue
        x, y = floor.lens.spot(px, py)
        if y < ledge_line([x, x + 0.1])[0] + 0.3:
            continue
        kit.stand(tufts[put % 4], (x, y, floor.height(x, y) - 0.01), r.uniform(0.6, 1.05), r.uniform(0, 6.3), LITTLE)
        put += 1
    cacti = [desert.saguaro(k) for k in range(3)]
    for i, (x, y, q) in enumerate(CACTI):
        kit.stand(cacti[i % 3], (x, y, floor.height(x, y)), q, (i % 5 - 2) * 0.14, THING, mirror=i % 2 == 1)
    for i, (x, q) in enumerate(SHELF_CACTI):
        kit.stand(cacti[i % 3], (x, SHELF - 0.42, WALL_TOP + 0.02), q, (i % 5 - 2) * 0.12, THING, mirror=i % 2 == 0)


def left_behind(floor):
    """A blank signpost by each way in, and a rail fence along the ledge."""
    at = lambda x, y, down=0.0: (x, y, floor.height(x, y) - down)
    kit.stand(vale.signpost(1), at(-0.95, 10.6), 0.72, 0.2, THING)
    kit.stand(vale.signpost(2), at(17.0, 5.0), 0.68, -0.25, THING, mirror=True)
    s = kit.Shape("fence", 5)
    for start, count in ((-4.6, 5), (17.2, 6)):
        xs = [start + 0.78 * i for i in range(count)]
        line = ledge_line(np.array(xs + [xs[-1] + 1]))
        built.rail_fence(s, [at(x, float(l) + 0.80) for x, l in zip(xs, line)], 1.05)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def canyon(floor, beds, step):
    xs = np.arange(-9.0, 25.0, 0.012 * step, dtype=np.float32)
    cliffs.wall("back-wall", xs, cliffs.edge(xs, WALL_FOOT, 0.42, 31), 0.0, WALL_TOP, beds, 31, back=2.4, uneven=0.10, fine=0.012 * step)
    far = xs[::2]
    cliffs.wall("second-wall", far, cliffs.edge(far, SHELF, 0.9, 41, 4.4), WALL_TOP, SECOND_TOP, beds, 41, back=1.8, fine=0.02 * step, uneven=0.34)
    cliffs.wall("third-wall", far, cliffs.edge(far, SHELF + 2.2, 1.2, 51, 5.0), SECOND_TOP - 0.3, SECOND_TOP + 1.7, beds, 51, back=1.0, fine=0.03 * step, uneven=0.4)
    cliffs.wall("ledge", xs, ledge_line(xs), -DROP, 0.02, rock.Beds(cover.BEDS_SEED + 3, 0.17, 0.3, -DROP), 61, back=0.75, uneven=0.02, slope=0.10, fine=0.012 * step)
    for i, (x, y, r, tall) in enumerate(BUTTES):
        profile = [(r * 1.10, -0.1), (r * 1.02, 0.08), (r * 0.94, tall * 0.35), (r * 0.80, tall * 0.62), (r * 0.84, tall * 0.70), (r * 0.72, tall)]
        rock.turned(f"butte-{i}", (x, y, floor.height(x, y) - 0.02), profile, beds, 300 + i * 17, squash=0.72, fine=0.016 * step, rough=0.09, gullies=0.55, boxy=0.12, top="#c28d66", sandy=0.16)


def lay_sand(lens, view, step=1.0):
    """The sand under a view (world px x0, x1, y0, y1) and a little past it,
    a point every `step` world px in the court."""
    floor = sand.Floor(lens, PANS, shelf(lens))
    near = lambda places, a, b: places[(places >= a - 260) & (places <= b + 260)]
    xs = sand.steps(((-1000, -120, 3), (-120, 1720, step), (1720, 2601, 3)))
    rows = sand.steps(((-60, 1010, step), (1010, 1801, 3)))
    floor.lay(near(xs, *view[:2]), near(rows, *view[2:]))
    return floor


def world(lens, view, step=1.0):
    """All that a view of the canyon shows; its cover is raised apart
    (cover.raise_block)."""
    floor = lay_sand(lens, view, step)
    canyon(floor, rock.Beds(cover.BEDS_SEED, 0.19, 5.0), step)
    rock.rubble("pebbles", scattered(floor, 420, 7), 7, index=LITTLE)
    rock.rubble("fallen", fallen(floor), 8, index=THING)
    plants(floor)
    left_behind(floor)
