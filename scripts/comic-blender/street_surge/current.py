"""Current: jagged lines of light, and how they become a picture. Lengths are
the picture's units (a panel's height is 900 of them), x to the right, y down."""
import cv2
import numpy as np

F = np.float32
FINE = 2  # drawn this much larger, px for each unit
WIDE, HIGH = 1200, 190

# The storm's own two lights (scenery/paint/coilworks-palette.ts COIL): what
# glows, and its hot core.
WEST = np.array((79, 134, 255), F) / 255, np.array((222, 236, 255), F) / 255
EAST = np.array((255, 197, 61), F) / 255, np.array((255, 240, 184), F) / 255


def jagged(rng, a, b, rough, bends=None):
    """A way from a to b, each bend to the other side of it than the last."""
    a, b = np.array(a, float), np.array(b, float)
    way = b - a
    far = max(np.hypot(*way), 1e-3)
    n = bends or max(4, int(far / 15))
    along = np.linspace(0, 1, n + 1)
    along[1:-1] += rng.uniform(-0.3, 0.3, n - 1) / n
    off = rng.uniform(0.35, 1, n + 1) * rough * np.where(np.arange(n + 1) % 2, 1, -1)
    off[[0, -1]] = 0
    return a + along[:, None] * way + off[:, None] * np.array([-way[1], way[0]]) / far


class Glowing:
    """A drawing of light: its hot lines, and the halo round them."""

    def __init__(self):
        tall, across = HIGH * FINE, WIDE * FINE
        self.y, self.x = np.mgrid[0:tall, 0:across].astype(F) / FINE
        self.halo = np.zeros((tall, across, 3), F)
        self.core = np.zeros((tall, across), F)
        self.hue = np.zeros((tall, across, 3), F)

    def line(self, points, wide, light, share=1.0, tip=0.3):
        """A line through the points, `wide` where it starts and `tip` of that
        where it ends."""
        glow, hot = light
        drawn = np.zeros_like(self.core)
        ends = [tuple(int(v * FINE * 8) for v in p) for p in points]
        for i, (a, b) in enumerate(zip(ends, ends[1:])):
            thick = wide * (1 - (1 - tip) * i / (len(ends) - 1))
            cv2.line(drawn, a, b, float(share), max(1, round(thick * FINE)), cv2.LINE_AA, 3)
        soft = 3.2 * (wide / 3) ** 0.3 * cv2.GaussianBlur(drawn, (0, 0), 5 * FINE) + 0.9 * cv2.GaussianBlur(drawn, (0, 0), 2 * FINE)
        self.halo += soft[..., None] * glow
        self.hue = np.where(drawn[..., None] > 0.02, hot, self.hue)
        self.core = np.maximum(self.core, drawn)

    def shine(self, share, color):
        """Light that lies there without a line in it."""
        self.halo += share[..., None].astype(F) * np.asarray(color, F)

    def picture(self, scale):
        """RGBA, 0 to 1, at `scale` px for each unit: the halo behind its lines."""
        most = self.halo.max(2)
        veil = (1 - np.exp(-1.25 * most)) * (1 - self.core)
        seen = self.core + veil
        light = self.hue * self.core[..., None] + self.halo / np.maximum(most, 1e-5)[..., None] * veil[..., None]
        size = round(WIDE * scale), round(HIGH * scale)
        small = cv2.resize(np.dstack([light, seen]).astype(F), size, interpolation=cv2.INTER_AREA)
        return np.dstack([small[..., :3] / np.maximum(small[..., 3:], 1e-4), small[..., 3]])
