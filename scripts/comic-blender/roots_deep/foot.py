"""How a root that stands takes hold of the ground (or, upside down, of the
roof): it widens into ridges, the ridges leave it as toes, some from high up,
and go into the earth, which is heaped up round it."""
import math

import kit
import numpy as np
from kinds import GROUND
from noise import mix, smooth, to_linear
from roots.wood import smooth_line

import world_noise as wn
from standing import earth

from .bark import faces
from .cave import DARK, DIM, TRODDEN, heave
from .views import ROOF

F = np.float32
TALL = 4.2         # how high up it starts to widen, in halves of its thickness


def eased(path, rounds=40):
    """The same line without its sharp bends, where bark would fold up."""
    path = np.asarray(path, float).copy()
    for _ in range(rounds):
        path[1:-1] = (path[:-2] + 2 * path[1:-1] + path[2:]) / 4
    return path


class Foot:
    """The foot of a root `thick` (half of what it measures) at `place`."""

    def __init__(self, place, thick, seed, lobes=7):
        self.place, self.thick, self.seed = np.asarray(place, float), float(thick), seed
        r = self.chance = np.random.default_rng(seed + 5)
        self.ways = [i * math.tau / lobes + float(r.uniform(-0.25, 0.25)) for i in range(lobes)]
        self.far = [float(r.uniform(0.7, 1.35)) for _ in self.ways]

    def ridge(self, angle):
        """1 or so along a toe, 0 between two."""
        turned = lambda way: np.angle(np.exp(1j * (angle - way)))
        return np.max([k * np.exp(-((turned(w) / 0.21) ** 2)) for w, k in zip(self.ways, self.far)], 0)

    def spread(self, low, ridge):
        """How far out the wood stands, `low` from 0 up the root to 1 where it
        goes into the earth."""
        return 1 + 0.20 * low ** 2 + ridge * (0.34 * low ** 2 + 0.62 * low ** 6)

    def swell(self, z, angle, crowned=False):
        """How much wider than itself the root is at this height, this way; how
        dark the earth has left it."""
        ridge = self.ridge(angle)
        low = np.clip(1 - (z - self.place[2]) / (TALL * self.thick), 0, 1)[:, None]
        top = np.clip(1 - (ROOF - z) / (3.0 * self.thick), 0, 1)[:, None] if crowned else 0
        soiled = smooth(1.15, 0.30, (z - self.place[2]) / self.thick)[:, None] * 0.45
        return self.spread(low, ridge) + (0.35 + 0.45 * ridge) * top ** 2, soiled

    def toes(self, seen=math.cos(0.85)):
        """Each as its line and how thick it is along it. None comes straight
        at us (`seen`): end on it would look stuck on, its ridge is enough."""
        for i, (way, far) in enumerate(zip(self.ways, self.far)):
            bend = float(self.chance.uniform(-0.7, 0.7))
            if math.cos(way + math.pi / 2) < seen:
                yield i, *self.toe(way, far, bend)

    def toe(self, way, far, bend):
        """A ridge that goes on: down inside its crest, free of it only at the
        floor, then along that and under it."""
        t, crest = self.thick, lambda up: self.spread(1 - up / TALL, far)
        marks = [(crest(up) - deep, up) for up, deep in ((1.9, 0.75), (1.2, 0.58), (0.7, 0.44), (0.40, 0.30))]
        end = marks[-1][0]
        marks += [(end + 0.5, 0.21), (end + 1.1 + far, 0.11), (end + 1.9 + 1.8 * far, -0.10)]
        line = []
        for out, up in marks:
            a = way + bend * max(0.0, out - end) / 4
            x, y = self.place[0] + out * t * math.cos(a), self.place[1] + out * t * math.sin(a)
            line.append((x, y, float(heave(x, y)) + up * t - (0.04 if up < 0 else 0)))      # the floor is that rough
        path = eased(smooth_line(line, 12))
        return path, t * np.interp(np.linspace(0, 1, len(path)), (0, 0.3, 0.6, 0.8, 1), (0.10, 0.25, 0.29, 0.19, 0.045))

    def claws(self):
        """Out of a crown, along the roof and into it."""
        t = self.thick
        for i, (way, far) in enumerate(zip(self.ways, self.far)):
            way, far, bend = way + 0.4, far * 0.8, float(self.chance.uniform(-0.7, 0.7))
            line = []
            for out, down in ((0.15, 1.15), (0.75, 0.72), (1.25, 0.34), (1.85, 0.13), (2.5 + far, 0.05), (3.2 + 1.8 * far, -0.10)):
                a = way + bend * max(0.0, out - 1) / 4
                line.append((self.place[0] + out * t * math.cos(a), self.place[1] + out * t * math.sin(a), ROOF - down * t))
            path = smooth_line(line, 8)
            yield i, path, t * np.interp(np.linspace(0, 1, len(path)), (0, 0.3, 1), (0.42, 0.27, 0.045))

    def heap(self):
        """The earth against it: highest in the corners between two toes,
        loose, darker where it meets the wood, run out flat into the floor."""
        t = self.thick
        a, d = np.meshgrid(np.linspace(0, math.tau, 241), np.linspace(0, 1, 46))
        between = 1 - 0.90 * np.clip(self.ridge(a) * 1.3, 0, 1)
        edge = self.swell(np.full(1, self.place[2]), a)[0]                  # where the wood goes in
        out = t * (edge * 0.8 + d * (1.7 + 0.4 * np.sin(2 * a + self.seed) + 0.3 * np.sin(5 * a + 2 * self.seed)))
        x, y = self.place[0] + out * np.cos(a), self.place[1] + out * np.sin(a)
        lump, grit = (wn.at(x + self.seed % 9, y + self.seed % 5, size, k, 3) for size, k in ((t * 0.5, 541), (0.045, 542)))
        rise = (1 - smooth(0.0, 1.0, d)) * between * (0.55 + 0.9 * lump)
        z = heave(x, y) - 0.034 * smooth(0.55, 1.0, d) + 0.42 * t * rise + 0.020 * (grit - 0.5) + 0.006
        col = mix(DIM, TRODDEN, smooth(0.3, 0.7, lump * 0.6 + grit * 0.4))
        col = mix(col, DARK * 0.70, (1 - smooth(0.16, 0.62, d)) * 0.85) * (0.86 + 0.28 * grit[..., None])
        me = kit.raw_mesh("heaped-earth", np.stack([x, y, z], -1).reshape(-1, 3).astype(F), faces(*a.shape)[:, ::-1], earth(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3).astype(F))
        kit.stand(me, (0, 0, 0), index=GROUND)
