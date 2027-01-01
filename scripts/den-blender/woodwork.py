"""What a room is boarded with: moldings along the wall, a ceiling on its
beams, a plank floor."""
import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from kit import Shape
from room import UNIT, WALL, up

SIDE = 10.5  # how far a room goes to each side
NEAR = 1.0   # and toward us
CEILING_FRONT = 3.4


def along_the_wall(s, profile, side=SIDE):
    """A molding: its profile of (out from the wall, height) in drawing units
    run from one side to the other."""
    row = lambda x: [(x, WALL - out * UNIT, z) for out, z in profile]
    return s.sheet([row(-side), row(side)][::-1], smooth=False)


def molding(name, material, row, profile, index=THING):
    s = Shape(name).use(material)
    along_the_wall(s, [(out, up(row - z)) for out, z in profile])
    kit.stand(s.mesh(), (0, 0, 0), index=index)


def boarded_ceiling(height, boards, behind):
    """Boards across the room, `behind` what shows between them."""
    s = Shape("ceiling", 5)
    wide, y, i = 0.235, WALL + 0.1, 0
    while y > CEILING_FRONT:
        s.use(boards).box((0, y - wide / 2, height + 0.02 + 0.002 * (i % 2)), (2 * SIDE, wide - 0.010, 0.04), 0.008)
        y -= wide
        i += 1
    s.use(behind).box((0, (WALL + CEILING_FRONT) / 2, height + 0.06), (2 * SIDE, WALL - CEILING_FRONT + 0.2, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-boards"  # seen at a slant, as the floor is


def beams(height, xs, wide, deep, wood):
    """Under the ceiling at each of `xs`, toward us; `wood` gives the k-th its
    material."""
    for k, x in enumerate(xs):
        b = Shape(f"beam{k}", k).use(wood(k))
        long = WALL - 0.02 - CEILING_FRONT
        b.box((x, CEILING_FRONT + long / 2, height - deep / 2 + 0.01), (wide, long, deep), 0.018)
        kit.stand(b.mesh(), (0, 0, 0), index=THING).name = f"ceiling-beam{k}"


def plank_floor(tones, between, seed=8):
    """Boards of `tones` that run toward us, their ends apart from row to row,
    `between` what shows in their gaps. No pen on them: at this slant it takes
    the floor's own fall for a crease and inks all of it from the wall to half
    way. Their gaps are lines enough."""
    r = np.random.default_rng(seed)
    wide, long = 0.24, 2.3
    s = Shape("floor", seed)
    s.use(between).box((0, (WALL + NEAR) / 2, -0.03), (2 * SIDE, WALL - NEAR + 0.4, 0.02), 0.001)
    for i in range(round(2 * SIDE / wide)):
        x = -SIDE + (i + 0.5) * wide
        y = NEAR - r.uniform(0, long)
        while y < WALL:
            y1 = min(y + long, WALL + 0.05)
            if y1 > NEAR:
                s.use(tones[int(r.integers(len(tones)))]).box((x, (y + y1) / 2, -0.01 + r.uniform(-0.001, 0.001)), (wide - 0.006, y1 - y - 0.006, 0.02), 0.005)
            y = y1
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
