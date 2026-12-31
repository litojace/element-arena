"""The court's cover, each piece filling its own solid footprint: from its
front edge on the ground to its back edge, where its top is drawn. Nothing
reaches past it, so what is seen is what stops a fighter."""
import math

import tools  # noqa: F401
import numpy as np

import rock

# How tall each kind stands is worked out from its footprint; how wide its
# foot and its cap are, and how the two halves of a pair differ, is here.
BEDS_SEED = 17


class Footprint:
    """One block's solid area (world px) as ground and height."""

    def __init__(self, lens, block):
        self.lens, self.block = lens, block
        self.x = (block["x"] + block["w"] / 2) / 100
        self.half = block["w"] / 200
        self.front = lens.y_at(block["y"] + block["h"])
        # how far back a thing lying on the ground may reach
        self.deep = min(self.half * 1.4, lens.y_at(block["y"]) - self.front)

    def tall(self, y, back):
        """How high a thing whose middle is `y` and whose top reaches `back`
        behind it may stand, for its top edge to meet the footprint's."""
        return self.lens.tall(self.lens.row(y + back) - self.block["y"])


def pillar(name, f, seed, side, cracks=0):
    """A toadstool of rock: a stout banded stem under a hard cap, a smaller
    one beside it, stones at its foot."""
    stem, cap = f.half * 0.70, f.half * 0.80
    y = f.front + stem * 0.86 + 0.03
    x = f.x + side * f.half * 0.12
    top = f.tall(y, cap * 0.80) + 0.015
    beds = rock.Beds(BEDS_SEED + seed, 0.115, top + 0.3)
    neck = top - 0.17
    profile = [(stem * 1.12, -0.05), (stem * 1.02, 0.05), (stem * 0.90, 0.16), (stem * 0.80, neck * 0.55), (stem * 0.66, neck * 0.86), (stem * 0.70, neck + 0.02)]
    rock.turned(name + "-stem", (x, y, 0), profile, beds, seed, squash=0.86, sandy=0.09, cracks=cracks, gullies=0.8)
    slab = [(cap * 0.70, neck - 0.012), (cap * 0.93, neck + 0.028), (cap * 1.0, neck + 0.075), (cap * 0.96, neck + 0.125), (cap * 0.84, top)]
    rock.turned(name + "-cap", (x - side * 0.012, y, 0), slab, rock.Beds(BEDS_SEED + seed + 40, 0.09, top + 0.3), seed + 5, squash=0.82, boxy=0.30, rough=0.07, cracks=cracks * 0.9, gullies=0.4)
    # its little neighbour, on the outer side
    r = f.half * 0.24
    nx, ny = f.x - side * (f.half - r * 1.25), f.front + 0.20
    high = 0.36
    rock.turned(name + "-neighbour", (nx, ny, 0), [(r * 1.12, -0.05), (r * 1.0, 0.05), (r * 0.78, high * 0.6), (r * 0.92, high * 0.78), (r * 0.66, high)], beds, seed + 9, squash=0.9, sandy=0.06, cracks=cracks * 0.7)
    rock.rubble(name + "-stones", [(f.x + side * f.half * 0.80, f.front + 0.10, 0, 0.055), (f.x + side * f.half * 0.60, f.front + 0.045, 0, 0.034),
                                   (f.x - side * f.half * 0.42, f.front + 0.05, 0, 0.040), (f.x + side * f.half * 0.86, f.front + 0.20, 0, 0.032)], seed)


def low_rock(name, f, seed, side, cracks=0):
    """Two flat-topped slabs, one on the other, and a smaller rock by them."""
    wide = f.half * 0.80
    y = f.front + wide * 0.62 + 0.03
    x = f.x - side * f.half * 0.12
    top = f.tall(y, wide * 0.56) - 0.025
    beds = rock.Beds(BEDS_SEED + seed, 0.085, top + 0.2)
    split = top * 0.52
    rock.turned(name + "-foot", (x, y, 0), [(wide * 1.03, -0.05), (wide * 1.0, 0.04), (wide * 0.97, split * 0.8), (wide * 0.88, split)], beds, seed, squash=0.66, boxy=0.25, sandy=0.06, cracks=cracks)
    rock.turned(name + "-slab", (x + side * 0.03, y + 0.02, 0), [(wide * 0.72, split - 0.02), (wide * 0.86, split + 0.03), (wide * 0.84, top - 0.05), (wide * 0.72, top)], rock.Beds(BEDS_SEED + seed + 40, 0.08, top + 0.2), seed + 5, squash=0.66, boxy=0.30, cracks=cracks)
    r = f.half * 0.27
    rock.turned(name + "-neighbour", (f.x + side * (f.half - r * 1.15), f.front + 0.10, 0), [(r * 1.08, -0.04), (r, 0.05), (r * 0.82, 0.13), (r * 0.6, 0.165)], beds, seed + 9, squash=0.72, sandy=0.04)
    rock.rubble(name + "-stones", [(f.x - side * f.half * 0.78, f.front + 0.045, 0, 0.034), (f.x + side * f.half * 0.36, f.front + 0.035, 0, 0.028)], seed)


def crumbled(name, f, seed, side):
    """What is left of a piece that broke: the stump of it, its top lying in
    slabs across, its stones round them. Low, and inside the footprint."""
    r = np.random.default_rng(seed)
    wide, y = f.half, f.front + f.deep * 0.46
    beds = rock.Beds(BEDS_SEED + seed, 0.115, 1.0)
    stump = [(wide * 0.62, -0.05), (wide * 0.58, 0.04), (wide * 0.50, 0.11), (wide * 0.44, 0.15)]
    rock.turned(name + "-stump", (f.x - side * wide * 0.16, y + 0.05, 0), stump, beds, seed, squash=0.72, sandy=0.06, rough=0.10, gullies=0.8)
    # its cap, broken in three: each slab leans on the stump or lies before it
    for k, (dx, dy, up, size, tilt) in enumerate(((0.42, 0.02, 0.10, 0.36, (0.10, 0.62, 0.3)), (-0.52, -0.10, 0.05, 0.30, (0.42, -0.30, 1.1)), (0.08, -0.17, 0.05, 0.25, (0.55, 0.12, 2.0)))):
        q = wide * size
        slab = rock.turned(f"{name}-slab-{k}", (0, 0, 0), [(q * 0.82, -0.055), (q, -0.02), (q * 0.97, 0.03), (q * 0.86, 0.055)], rock.Beds(BEDS_SEED + seed + 40, 0.07, 0.3, -0.1), seed + 3 + k, squash=0.8, boxy=0.7, rough=0.10, gullies=0.5)
        slab.location, slab.rotation_euler = (f.x + side * dx * wide, y + dy, up), (tilt[0], side * tilt[1], tilt[2])
    spots = []
    for k in range(24):
        size = r.uniform(0.035, 0.060) if k < 6 else r.uniform(0.014, 0.032)
        turn, far = r.uniform(0, math.tau), r.uniform(0.70, 0.95)
        spots.append((f.x + (wide - size * 1.4) * far * math.cos(turn), y + f.deep * 0.40 * far * math.sin(turn), 0, size))
    rock.rubble(name + "-stones", spots, seed)


STATES = {"whole": 0.0, "cracked": 1.0, "crumbled": None}


def raise_block(lens, i, state="whole"):
    """The court's i-th block; its half-turn twin stands the other way round."""
    block, cracks = lens.plan["blocks"][i], STATES[state]
    f, side, seed = Footprint(lens, block), -1 if i % 2 else 1, 100 + i * 31
    if cracks is None:
        return crumbled(f"block-{i}", f, seed, side)
    build = pillar if block["h"] > block["w"] else low_rock
    build(f"block-{i}", f, seed, side, cracks)
