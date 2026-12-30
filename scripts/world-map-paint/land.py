"""The lay of the land: heights and colours on one square grid, by arithmetic.

`Land()` holds, for every grid point, its height, its colour, how much it
belongs to each region and whether it is water.
"""
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import splev, splprep

from layout import CENTRE, DOZY_TOP, OLD_FLOOR, PITCH, PLAZA, PLAZA_R, POOL, REGIONS, RIVER, ROAD, SPIRE, SPUR, STAGE, TRACK, VOLCANO

HALF = 15.0  # the grid covers x and y from -HALF to HALF
RNG = 11


def hexc(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def fbm(n, scale, seed, octaves=5):
    """Cloudy noise, 0 to 1, `scale` blobs across the grid."""
    r, out, amp, total = np.random.default_rng(seed), np.zeros((n, n), np.float32), 1.0, 0.0
    for i in range(octaves):
        k = int(scale * 2 ** i) + 3
        if k > n:
            break
        out += amp * nd.zoom(r.random((k, k)).astype(np.float32), n / k, order=3, mode="nearest", grid_mode=True)[:n, :n]
        total += amp
        amp *= 0.5
    return out / total


def curve(points, count=1400):
    p = np.array(points, float).T
    t, _ = splprep(p, s=0, k=3)
    return np.array(splev(np.linspace(0, 1, count), t)).T


class Land:
    def __init__(self, n=1500):
        self.n = n
        axis = np.linspace(-HALF, HALF, n, dtype=np.float32)
        self.x, self.y = np.meshgrid(axis, axis)  # row 0 is the south edge
        self.fine, self.mid = fbm(n, 90, 1, 4), fbm(n, 14, 2)
        self.wide, self.wide2, self.mid2 = fbm(n, 5, 3), fbm(n, 5, 4), fbm(n, 14, 5)
        self._regions()
        self._coast()
        self.road = self._line(curve(ROAD))
        self.spur = self._line(curve(SPUR, 300))
        self.river = self._line(curve(RIVER, 500))
        self._heights()
        self._colours()

    # ---- reading it
    def at(self, field, x, y):
        i = np.clip(((np.asarray(y) + HALF) / (2 * HALF) * (self.n - 1)), 0, self.n - 1)
        j = np.clip(((np.asarray(x) + HALF) / (2 * HALF) * (self.n - 1)), 0, self.n - 1)
        return field[np.round(i).astype(int), np.round(j).astype(int)]

    def ground(self, x, y):
        return float(self.at(self.z, x, y))

    def away(self, x, y):
        return np.hypot(self.x - x, self.y - y)

    def _line(self, pts):
        """Distance from every point to a line, in ground units."""
        mask = np.ones((self.n, self.n), bool)
        ij = np.round((pts + HALF) / (2 * HALF) * (self.n - 1)).astype(int)
        mask[ij[:, 1], ij[:, 0]] = False
        return nd.distance_transform_edt(mask).astype(np.float32) * 2 * HALF / (self.n - 1)

    # ---- making it
    def _regions(self):
        """Each region's share of every point: borders wander, and are narrow."""
        wx = self.x + (self.wide - 0.5) * 3.4 + (self.mid - 0.5) * 1.6
        wy = self.y + (self.wide2 - 0.5) * 3.4 + (self.mid2 - 0.5) * 1.6
        d = [np.hypot(wx - r.center[0], (wy - r.center[1]) * 0.95) / r.reach for r in REGIONS]
        d.append(np.hypot((wx - CENTRE[0]) * 1.12, (wy - CENTRE[1]) * 0.80))
        w = np.exp(-(np.stack(d) - np.min(d, 0)) / 0.17)
        town = smooth(2.9, 2.2, self.away(PLAZA[0] - 0.2, PLAZA[1]) + (self.mid - 0.5) * 0.8)
        w = w / w.sum(0) * (1 - town)
        w[8] += town
        self.w = w.astype(np.float32)  # [0..7] the regions, [8] the meadow

    def _coast(self):
        ang = np.arctan2(self.y, self.x)
        r = np.hypot(self.x / 11.9, self.y / 12.2)
        wob = (self.mid - 0.5) * 0.24 + (self.wide - 0.5) * 0.30 + 0.018 * np.sin(ang * 9)
        self.inland = (1 - r + wob) * 12  # above 0 is land, in about ground units
        # room for the Promenade's range in the north-east, none for a spit in the south-east
        self.inland += 3.2 * np.exp(-(np.hypot(self.x - 8.2, self.y - 11.0) / 3.0) ** 2) - 3.0 * np.exp(-(np.hypot(self.x - 12.2, self.y + 7.4) / 2.2) ** 2)
        self.inland += 1.6 * np.exp(-(np.hypot(self.x - 5.6, self.y + 10.6) / 2.2) ** 2)  # room for the eighth land's floor
        bay = np.hypot((self.x + 9.9) / 4.3, (self.y - 1.7) / 2.9) + (self.mid - 0.5) * 0.45
        self.bay = np.clip(1.25 - bay, 0, 1.3)

    def _heights(self):
        W = self.w
        base = 0.34 + 0.30 * (self.mid - 0.5) + 0.05 * (self.fine - 0.5)
        z = base.copy()
        # the Vale's mesas: flat tops, sheer sides
        for x, y, a, b, h in ((-9.9, -5.6, 1.5, 1.0, 1.7), (-8.9, -7.9, 1.7, 0.8, 1.25), (-9.9, -2.8, 1.0, 0.7, 1.3)):
            d = np.hypot((self.x - x) / a, (self.y - y) / b) + (self.mid - 0.5) * 0.8
            z += h * smooth(1.08, 0.94, d) * 0.62 + h * smooth(1.32, 1.18, d) * 0.38
        # the Dozy Heights' plateau
        d = np.hypot((self.x - 1.6) / 3.3, (self.y - 9.2) / 2.2) + (self.mid - 0.5) * 0.42
        z += DOZY_TOP * smooth(1.10, 0.95, d)
        self.dozy = smooth(1.12, 1.0, d)
        # the grey range behind the Promenade
        ridge = np.exp(-((self.y - 11.0 - 0.3 * np.sin(self.x)) / 0.95) ** 2) * smooth(4.2, 6.0, self.x) * smooth(12.6, 10.6, self.x)
        peak = 1 - np.abs(2 * fbm(self.n, 11, 8, 5) - 1)
        z += ridge * (1.0 + 4.2 * np.clip(peak - 0.45, 0, 1))
        self.range = ridge
        # the volcano and the red buttes of the Candlewax Peaks
        d = self.away(*VOLCANO) + (self.mid - 0.5) * 0.9
        cone = 3.9 * np.clip(1 - d / 2.7, 0, 1) ** 1.35
        self.crater = smooth(0.66, 0.5, d)
        z += np.minimum(cone, 2.45) - self.crater * 0.45
        self.cone = smooth(2.7, 2.2, d)
        for x, y, a, h in ((8.5, 4.3, 0.55, 1.0), (10.6, 0.3, 0.7, 1.25), (9.2, -1.2, 0.5, 0.8)):
            d = self.away(x, y) / a + (self.mid - 0.5) * 0.8
            for k, s in enumerate((1.3, 1.0, 0.74)):
                z += h / 3 * smooth(s, s - 0.1, d)
        # flat ground where people build
        for x, y, r, h in ((*PLAZA, 2.0, 0.34), (*STAGE, 0.9, 0.34), (*TRACK[:2], 1.0, 0.32), (*PITCH[:2], 0.9, 0.32), (*OLD_FLOOR, 1.9, 0.34), (*SPIRE, 2.3, 0.50), (-7.9, -3.9, 1.3, 0.36), (8.3, -5.2, 2.6, 0.40), (7.2, 8.0, 2.0, 0.42), (-5.6, 7.9, 2.0, 0.36)):
            f = smooth(r + 0.8, r, self.away(x, y))
            z = z * (1 - f) + h * f
        # the road and the river lie in the land
        low = nd.gaussian_filter(z, 14)
        f = smooth(0.62, 0.22, np.minimum(self.road, self.spur))
        z = z * (1 - f) + low * f
        run = smooth(0.36, 0.17, self.river + (self.fine - 0.5) * 0.12)
        z = z * (1 - run) - 0.02 * run
        pool = smooth(1.06, 0.98, np.hypot((self.x - POOL[0]) / 0.95, (self.y - POOL[1]) / 0.7) + (self.mid - 0.5) * 0.25)
        z = z * (1 - pool) + 0.02 * pool
        # the lagoon
        lagoon = smooth(0.12, 0.5, self.bay)
        z = z * (1 - lagoon) - 0.28 * lagoon
        self.wet = np.clip(np.maximum.reduce([run, pool, lagoon]), 0, 1)
        self.lagoon = lagoon
        shore = smooth(-0.1, 0.75, self.inland)
        z = z * shore - 0.5 * (1 - shore)
        self.z = z.astype(np.float32)

    def _paving(self, col, fine):
        """The Plaza's round paving: rings of stones and colored points."""
        d = self.away(*PLAZA) + (self.fine - 0.5) * 0.05
        a = np.arctan2(self.y - PLAZA[1], self.x - PLAZA[0])
        row = np.floor(d / 0.14)
        joint = np.minimum(np.abs((d / 0.14) % 1 - 0.5), np.abs((a * (row + 2) * 1.6 + row * 0.5) % 1 - 0.5) * np.maximum(d, 0.2) * 2)
        tone = (0.93 + 0.14 * ((np.sin(np.floor(a * (row + 2) * 1.6 + row * 0.5 + 0.5) * 12.9 + row * 78.2) * 43758.5) % 1))[..., None]
        stones = hexc("#ecdcb8") * tone * (1 - 0.28 * smooth(0.12, 0.0, joint)[..., None])
        for i, c in enumerate(("#e8804a", "#4cb0e0", "#a488e8", "#58c8a8", "#e8b63a", "#e07ab0", "#7f9af0", "#8cc25a")):
            q = np.abs(np.angle(np.exp(1j * (a - i * np.pi / 4 - np.pi / 8))))
            f = smooth(0.03, 0.0, q * d - 0.17 * np.clip((PLAZA_R * 0.95 - d) / PLAZA_R, 0, 1))[..., None] * smooth(0.62, 0.66, d)[..., None] * smooth(PLAZA_R * 0.95, PLAZA_R * 0.9, d)[..., None]
            stones = stones * (1 - f * 0.7) + hexc(c) * f * 0.7
        rim = smooth(PLAZA_R - 0.1, PLAZA_R - 0.06, d)[..., None]
        stones = stones * (1 - rim) + hexc("#c9b48c") * rim
        f = smooth(PLAZA_R + 0.02, PLAZA_R - 0.02, d)[..., None]
        return col * (1 - f) + stones * (0.9 + 0.2 * fine) * f

    def _colours(self):
        W, fine, mid = self.w, self.fine[..., None], self.mid[..., None]
        grass = lambda a, b, c=None: hexc(a) * (1 - mid) + hexc(b) * mid
        ground = [
            grass("#a99a3f", "#d9bd62"), grass("#e8d6a0", "#f5e8bd"), grass("#39406f", "#5a5a94"),
            grass("#79b38d", "#b1d8a8"), grass("#a58cc4", "#d6bfe2"), grass("#b56f45", "#e0a468"),
            grass("#3f4d6b", "#64748f"), grass("#3f5563", "#647f78"), grass("#74a443", "#a8c95c"),
        ]
        col = sum(g * W[i][..., None] for i, g in enumerate(ground))
        col = col * (0.80 + 0.40 * fine)
        # patchwork fields in the meadow and the Vale: furrows, each its own way
        for x, y, a, b, t, c1, c2 in ((2.9, -4.6, 0.95, 0.6, 0.35, "#e2c65a", "#b99a3e"), (3.5, 0.6, 0.85, 0.65, -0.3, "#9ac25a", "#6f9a3e"),
                                      (-3.2, -2.7, 0.7, 0.55, 0.2, "#e6cf6c", "#c0a244"), (2.7, 3.2, 0.8, 0.5, 0.15, "#c9dc7a", "#8fb04c"),
                                      (-3.4, 2.7, 0.7, 0.5, -0.2, "#d98f6a", "#b06a4a"), (1.4, -6.2, 0.7, 0.5, -0.25, "#a6cf66", "#78a244")):
            u = (self.x - x) * np.cos(t) + (self.y - y) * np.sin(t)
            v = -(self.x - x) * np.sin(t) + (self.y - y) * np.cos(t)
            f = (smooth(a, a - 0.06, np.abs(u) + (self.fine - 0.5) * 0.1) * smooth(b, b - 0.06, np.abs(v) + (self.fine - 0.5) * 0.1))[..., None]
            furrow = smooth(-0.2, 0.2, np.sin(v * 34 + (self.fine - 0.5) * 2))[..., None]
            col = col * (1 - f) + (hexc(c1) * furrow + hexc(c2) * (1 - furrow)) * (0.86 + 0.28 * fine) * f
        gy, gx = np.gradient(self.z, 2 * HALF / (self.n - 1))
        slope = np.hypot(gx, gy)
        self.slope = slope
        rockw = smooth(0.75, 1.5, nd.gaussian_filter(slope, 1.2))[..., None]
        band = (np.sin((self.z + (self.mid - 0.5) * 0.25) * 21) * 0.5 + 0.5)[..., None]
        band = 0.35 * smooth(0.3, 0.7, band) + 0.65 * smooth(0.55, 0.62, band)
        red = hexc("#a9502f") * (1 - band) + hexc("#e08a5a") * band
        violet = hexc("#5c4a86") * (1 - band * 0.6) + hexc("#9b86c0") * band * 0.6
        slate = hexc("#5b5876") * (1 - band * 0.5) + hexc("#8e8aa6") * band * 0.5
        basalt = hexc("#54414f") * (1 - band * 0.5) + hexc("#8a6a6a") * band * 0.5
        rock = (red * (W[0] + 0.0)[..., None] + slate * (W[1] + W[2] + W[6] + W[7] + W[4])[..., None]
                + violet * W[3][..., None] + red * W[5][..., None] + slate * W[8][..., None])
        dz = self.dozy[..., None]
        rock = rock * (1 - dz) + violet * dz
        cone = self.cone[..., None]
        rock = rock * (1 - cone) + basalt * cone
        col = col * (1 - rockw) + rock * rockw
        col = col * (1 - cone * 0.75) + basalt * (0.8 + 0.5 * fine) * cone * 0.75
        lava = self.crater[..., None]
        col = col * (1 - lava) + hexc("#ffb13c") * lava
        crack = smooth(0.05, 0.015, np.abs(np.sin(np.arctan2(self.y - VOLCANO[1], self.x - VOLCANO[0]) * 2.5 + 3 * (self.mid - 0.5))) * self.away(*VOLCANO) * 0.4)
        crack = (crack * smooth(1.7, 0.9, self.away(*VOLCANO)))[..., None]
        col = col * (1 - crack) + hexc("#ff8a2a") * crack
        self.hot = np.clip(lava + crack, 0, 1)[..., 0]
        rg = np.clip(self.range * 1.6, 0, 1)[..., None]
        snow = smooth(1.75, 2.25, self.z + (self.fine - 0.5) * 0.7)[..., None]
        col = col * (1 - rg) + (hexc("#6d6593") * (0.75 + 0.5 * fine) * (1 - snow) + hexc("#f3effb") * snow) * rg
        # paving where a region has it
        for (x, y, r, a, b) in ((6.9, 7.3, 1.5, "#d9c6ec", "#b79ed2"), (8.9, -4.6, 1.2, "#5d6b86", "#46536e"), (-5.4, 7.6, 0.8, "#7d72ae", "#5f5790")):
            d = self.away(x, y) + (self.fine - 0.5) * 0.12
            ring = smooth(0.80, 0.9, np.abs(np.sin(d * 9)))[..., None]
            f = smooth(r, r - 0.08, d)[..., None]
            col = col * (1 - f) + (hexc(a) * (1 - ring) + hexc(b) * ring) * (0.86 + 0.28 * fine) * f
        col = self._paving(col, fine)
        # the road: its own ground in each land, a worn middle and a dark verge
        way = ["#ecd9a6", "#c99a63", "#9a8dcb", "#e4dcf0", "#f0dcf4", "#f0cd98", "#9fadc6", "#6b5e94", "#ecd8a8"]
        road = sum(hexc(c) * W[i][..., None] for i, c in enumerate(way)) * (0.88 + 0.24 * fine)
        d = np.minimum(self.road, self.spur + 0.05) + (self.fine - 0.5) * 0.10
        d = d + smooth(PLAZA_R + 0.02, PLAZA_R - 0.05, self.away(*PLAZA))  # it ends at the Plaza's paving
        verge = smooth(0.40, 0.29, d)[..., None]
        col = col * (1 - verge * 0.45)
        lane = (smooth(0.30, 0.27, d) * (1 - smooth(0.25, 0.4, self.wet)))[..., None]
        col = col * (1 - lane) + road * lane
        # wet sand, shallows and deep water
        wet = self.wet[..., None]
        deep = smooth(0.4, 1.1, self.bay)[..., None]
        water = hexc("#56d6cf") * (1 - deep) + hexc("#1f9fb6") * deep
        bank = smooth(0.02, 0.35, wet) * (1 - smooth(0.35, 0.8, wet))
        col = col * (1 - bank * 0.6) + hexc("#f6ecc6") * bank * 0.6
        self.water = smooth(0.45, 0.62, self.wet)
        self.beach = smooth(1.05, 0.35, self.inland)[..., None]
        tint = sum(hexc(c) * W[i][..., None] for i, c in enumerate(
            ["#ecd8a0", "#f6e9c0", "#8d86b8", "#d9d6ea", "#e6d6ee", "#d99a6a", "#7f8ca4", "#6f6596", "#efe0ae"]))
        col = col * (1 - self.beach) + tint * (0.88 + 0.24 * fine) * self.beach
        wm = self.water[..., None]
        ripple = smooth(0.60, 0.70, nd.zoom(self.fine[::3, ::1], (3, 1), order=1)[: self.n, : self.n])[..., None]
        col = col * (1 - wm) + (water * (1 - 0.35 * ripple) + 0.35 * ripple) * wm
        self.rgb = np.clip(col, 0, 1).astype(np.float32)

