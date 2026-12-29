"""Painting: every texel of the atlas knows which spot of the model it is, and is
given a colour there. No projection seams, and any mark can be drawn in 3D."""
import numpy as np
from PIL import Image
from scipy import ndimage

from . import sdf


def rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)]) / 255


def mix(a, b, t):
    t = np.asarray(t)
    if t.ndim == 1:
        t = t[:, None]
    return a + (b - a) * t


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(t, stops):
    """Colours along t. stops: [(at, colour)]."""
    xs = [s[0] for s in stops]
    cs = np.array([s[1] for s in stops])
    return np.column_stack([np.interp(t, xs, cs[:, i]) for i in range(3)])


class Noise:
    """Smooth 3D noise, one lattice for every use."""

    def __init__(self, seed=7, n=32):
        self.g = np.random.default_rng(seed).random((n, n, n))

    def __call__(self, P, scale=1.0, octaves=3):
        out, amp, total = np.zeros(len(P)), 1.0, 0.0
        Q = P * np.asarray(scale)
        for _ in range(octaves):
            out += amp * ndimage.map_coordinates(self.g, Q.T, order=1, mode="grid-wrap")
            total += amp
            amp *= 0.5
            Q = Q * 2.03 + 11.7
        return out / total


class Canvas:
    """The atlas of one model: where each texel is, then its colour."""

    def __init__(self, model, size):
        self.m, self.size = model, size
        self.tri = np.full((size, size), -1, np.int32)
        self.bary = np.zeros((size, size, 3), np.float32)
        self.corners = []
        self._raster()
        ys, xs = np.nonzero(self.tri >= 0)
        self.at = (ys, xs)
        self._on = np.array(self.corners)[self.tri[ys, xs]], self.bary[ys, xs].astype(float)
        T, take = self._on[0], self.take
        self.P, self.loc = take(model.V), take(model.loc)
        N = take(model.N)
        self.N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        self.pid = model.pid[T[:, 0]]
        self.light = take(np.column_stack(corner_light(model)))
        self.color = np.zeros((len(ys), 3))
        self.alpha = np.ones(len(ys))

    def take(self, A):
        """Values given for each vertex, (n, k), as each texel sees them."""
        T, B = self._on
        return np.einsum("ijk,ij->ik", A[T], B)

    def _raster(self):
        s, uv = self.size, self.m.uv * self.size
        at = 0
        for q in self.m.F:
            k = len(q)
            for i in range(1, k - 1):
                self._triangle(len(self.corners), uv[[at, at + i, at + i + 1]], s)
                self.corners.append((q[0], q[i], q[i + 1]))
            at += k

    def _triangle(self, t, U, s):
        lo = np.maximum(np.floor(U.min(0) - 0.5).astype(int), 0)
        hi = np.minimum(np.ceil(U.max(0) + 0.5).astype(int), s - 1)
        x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1) + 0.5, np.arange(lo[1], hi[1] + 1) + 0.5)
        a, b, c = U
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9:
            return
        w1 = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d
        w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
        w0 = 1 - w1 - w2
        m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        if not m.any():
            return
        yy, xx = (y[m] - 0.5).astype(int), (x[m] - 0.5).astype(int)
        self.tri[yy, xx] = t
        self.bary[yy, xx] = np.column_stack([w0[m], w1[m], w2[m]])

    def each(self):
        """(part, mask of its texels) for every part."""
        for i, p in enumerate(self.m.parts):
            yield p, self.pid == i

    def save(self, path, quality=90, alpha=False):
        """v runs up in UVs and down in pictures, so rows are flipped on the way out."""
        s = self.size
        img = np.zeros((s, s, 4))
        img[self.at] = np.column_stack([self.color, self.alpha])
        full = self.tri >= 0
        near = ndimage.distance_transform_edt(~full, return_distances=False, return_indices=True)
        img = img[tuple(near)]
        px = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)[::-1]
        im = Image.fromarray(px if alpha else px[..., :3])
        im.save(path, quality=quality, method=6, exact=True) if path.endswith(".webp") else im.save(path)
        return im


def corner_light(model, reach=0.2):
    """How open each vertex is to the air (1 open, 0 shut in), and its curvature.
    Hand-made parts have no shape to ask, so they stand in open air."""
    open_, bend = np.ones(len(model.V)), np.zeros(len(model.V))
    for i, part in enumerate(model.parts):
        if part.shape is not None:
            m = model.pid == i
            open_[m] = sdf.occlusion(part.shape, model.V[m], model.N[m], reach)
            bend[m] = sdf.bend(part.shape, model.V[m])
    return open_, bend
