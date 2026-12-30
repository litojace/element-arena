"""Dozy Heights' stones: broad floating islands that carry the trail, their
turf rolling a little, their rock drawing in under them."""
import cv2
import numpy as np

import kit
import meadow
from camera import GROUND, UNIT
from kinds import THING
from noise import mix, rgb, smooth, wave
from terrain import STEP

from . import palette as P

F = np.float32
# Each stone: its first and last stop, how far past them it reaches west and
# east, half its depth on the picture, and how far its east end rounds off.
STONES = ((0, 1, 212, 216, 134, 130), (2, 2, 200, 200, 120, 130), (3, 4, 206, 206, 134, 130), (5, 6, 206, 200, 134, 130), (7, 8, 190, 900, 140, 460))
LOOKOUT = 640       # how far past the Nest its road runs
DEEP = -2.0         # where a stone's rock is lost in the cloud
CORNER = 130


class Islands:
    def __init__(self, terrain, layout):
        self.t = terrain
        stops = layout["stops"]
        self.spans = [((stops[a][0] - west) / UNIT, (stops[b][0] + east) / UNIT) for a, b, west, east, _, _ in STONES]
        self.halves = [deep / UNIT / GROUND.sin for *_, deep, _ in STONES]
        self.road_end = (stops[-1][0] + LOOKOUT) / UNIT
        self.turf = self._outline()
        pond = next(p for p in layout["placements"] if p["kind"] == "pond")
        self.pond = (pond["x"] / UNIT, GROUND.y_at(pond["y"]) + 0.56 * pond["k"], 0.50 * pond["k"], 0.60 * pond["k"])

    def _outline(self):
        """Where there is turf, on the ground's grid."""
        x, y = self.t.grid()
        on = np.zeros(x.shape, bool)
        xs = x[0]
        for i, ((x0, x1), half, stone) in enumerate(zip(self.spans, self.halves, STONES)):
            corner = lambda gap, over: np.sqrt(np.clip(1 - (1 - np.clip(gap / (over / UNIT), 0, 1)) ** 2.4, 0, 1))
            broad = corner(xs - x0, CORNER) * corner(x1 - xs, stone[5]) * half
            mid = self.t.road_y((x0 + x1) / 2)
            back = mid + broad * (0.88 + 0.20 * wave(xs, 510 + i, 3.4))
            front = mid - broad * (0.90 + 0.13 * wave(xs, 520 + i, 2.2, 5))
            on |= ((xs > x0) & (xs < x1))[None] & (y < back[None]) & (y > front[None])
        return on

    def _shore(self, x, y):
        """How far outside the pond a point lies: under 0 it is in it."""
        cx, cy, a, b = self.pond
        return (np.hypot((x - cx) / a, (y - cy) / b) - 1) * a

    def heights(self):
        t = self.t
        x, y = t.grid()
        out = cv2.distanceTransform((~self.turf).astype(np.uint8), cv2.DIST_L2, 5) * STEP
        inside = cv2.distanceTransform(self.turf.astype(np.uint8), cv2.DIST_L2, 5) * STEP
        n = lambda size, seed, octaves=5: t.noise(x.shape, size, seed, octaves)
        wide, mid, crag = n(3.6, 531), n(0.9, 532), n(0.55, 533)
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        clear = smooth(0.08, 1.1, gap) * smooth(0.0, 0.7, inside) * smooth(0.05, 0.8, self._shore(x, y))
        z = clear * ((wide - 0.42) * 0.36 + (mid - 0.5) * 0.10) - 0.10 * smooth(0.22, 0.0, inside) - 0.025 * smooth(0.05, -0.05, gap)
        z -= np.minimum(out * (7.0 + 9.0 * crag), 3.0)
        z -= 0.10 * smooth(0.03, -0.06, self._shore(x, y))
        t.z = z.astype(F)
        # the rock draws in under the turf, in buttresses
        soft = cv2.GaussianBlur(out, (0, 0), 5)
        gy, gx = np.gradient(soft, STEP)
        steep = np.maximum(np.hypot(gx, gy), 1e-3)
        down = np.clip(-z - 0.12, 0, None)
        pull = np.where(out > 0, out + (0.30 + 0.75 * (crag - 0.35)) * down ** 1.15, 0)
        self.at = (x - gx / steep * pull, y - gy / steep * pull)
        self.inside = inside.astype(F)

    def colours(self):
        t = self.t
        x, y = t.grid(fine=True)
        n = lambda size, seed, octaves=5, flat=1.0: t.noise(x.shape, size, seed, octaves, flat)
        wide, mid, fine, grain = n(3.6, 531), n(0.9, 532), n(0.24, 534, 4), n(0.09, 535, 3, 1.4)
        inside = cv2.resize(self.inside, x.shape[::-1])
        gap = np.abs(y - t.road_y(x)) - t.road_half(x)
        # past the lookout the road ends, worn round
        gap = np.maximum(gap, np.hypot(np.clip(x - self.road_end + 0.6, 0, None), y - t.road_y(x)) - 0.75 - (mid - 0.5) * 0.4)
        col = mix(rgb(P.GRASS_LOW), rgb(P.GRASS), smooth(0.32, 0.54, mid * 0.6 + fine * 0.4))
        col = mix(col, rgb(P.GRASS_LIT), smooth(0.54, 0.76, mid * 0.5 + fine * 0.5) * 0.75)
        col = mix(col, rgb(P.MOSS), smooth(0.54, 0.70, wide) * 0.5)
        col = col * (0.82 + 0.36 * grain[..., None])
        worn = smooth(0.07, -0.02, gap)
        col = mix(col, rgb(P.SOIL) * (0.82 + 0.36 * grain[..., None]), worn)
        self._paint = np.clip(col, 0, 1).astype(F)
        self._bare = np.clip(np.maximum.reduce([worn, smooth(0.02, 0.0, inside), smooth(0.10, 0.02, self._shore(x, y))]), 0, 1)
        return np.dstack([self._paint, np.zeros(x.shape, F)])

    def mesh(self):
        self.t.mesh(self.colours(), (P.ROCK, P.ROCK_LIT, 6), at=self.at, floor=DEEP, cliffs=-0.16)

    def sow(self):
        meadow.sow(self.t, self._paint, self._bare, self._bare, 520_000, tall=0.85, clumps=(0.20, 0.60))

    def open(self, x, y):
        return float(meadow.painted_at(self.t, self._bare, np.array([x]), np.array([y]))[0]) < 0.1

    def rim(self, i, u, side=-1):
        """A point of stone i's rim: u from 0 (west) to 1, on our side."""
        x0, x1 = self.spans[i]
        x = x0 + (x1 - x0) * u
        j = int((x - self.t.x0) / STEP)
        ys = np.nonzero(self.turf[:, j])[0]
        if not len(ys):
            raise ValueError(f"heights: stone {i} has no turf at {u:.2f} of its length")
        k = ys[0] if side < 0 else ys[-1]
        return x, float(self.t.ys[k]), float(self.t.z[k, j])

    def hang(self):
        """Roots and crystals on the rock under each stone's near rim."""
        s = kit.Shape("roots", 3)
        c = kit.Shape("rim-crystals", 4)
        bark = kit.timber(P.WOOD_DARK, "#33233c")
        for i, (x0, x1) in enumerate(self.spans):
            for k in range(int((x1 - x0) * 0.9)):
                x, y, z = self.rim(i, s.rnd.uniform(0.10, 0.90))
                long, lean = s.rnd.uniform(0.35, 0.85), s.rnd.uniform(-0.15, 0.15)
                s.use(bark).tube([(x, y + 0.05, z), (x + lean * 0.3, y - 0.035, z - long * 0.3), (x + lean, y - 0.01, z - long * 0.65), (x + lean * 0.7, y + 0.08, z - long)], [0.030, 0.026, 0.017, 0.005], 7)
            for k in range(2):
                x, y, z = self.rim(i, s.rnd.uniform(0.2, 0.8))
                c.use(kit.hue(P.CRYSTAL, second="#efe2ff", rough=0.2, glow=0.10, mottle=0.1, worn=0.5))
                for m in range(4):
                    c.crystal((x + (m - 1.5) * 0.07, y + 0.10, z - 0.38), 0.045, s.rnd.uniform(0.20, 0.36), (0.75, (m - 1.5) * 0.28, 0))
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
        kit.stand(c.mesh(), (0, 0, 0), index=THING)
