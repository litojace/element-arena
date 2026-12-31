"""Fog in a box of voxels, the light that goes through it, and its picture.
The box's axes are y (down), x (right), z (toward us)."""
import numpy as np

F = np.float32


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(shape, cell, rng):
    """Smooth noise, -1 to 1, a new value about every `cell` voxels."""
    out = rng.uniform(-1, 1, [int(np.ceil(n / cell)) + 2 for n in shape]).astype(F)
    for axis, n in enumerate(shape):
        at = np.arange(n) / cell
        i, k = at.astype(int), (at % 1).astype(F)
        k = (k * k * (3 - 2 * k)).reshape([-1 if a == axis else 1 for a in range(3)])
        out = np.take(out, i, axis) * (1 - k) + np.take(out, i + 1, axis) * k
    return out


def melt(a, b, k):
    """The deeper of the two, rounded off where they cross."""
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.maximum(a, b) + h * h * k / 4


def lesser(p, rng, many=11):
    """Small puffs that swell out of a great one's skin, most of them on top."""
    for _ in range(many):
        side, up = rng.uniform(0, 2 * np.pi), rng.uniform(-0.25, 1)
        out, r = np.sqrt(1 - up * up), p.r * rng.uniform(0.26, 0.5)
        far = p.r - r * 0.45
        yield p.x + far * out * np.cos(side), p.y - far * up * p.flat, p.z + far * out * np.sin(side), r


class Box:
    """`per` voxels to a cloud's half width, across the bounds given."""

    def __init__(self, per, x, y, z):
        self.per, self.x0, self.y0 = per, x[0], y[0]
        ys, xs, zs = (np.arange(int((b - a) * per)) / per + a for a, b in (y, x, z))
        self.y, self.x, self.z = (v.astype(F) for v in (ys[:, None, None], xs[None, :, None], zs[None, None, :]))
        self.shape = (len(ys), len(xs), len(zs))

    def around(self, x, y, z, reach):
        """The voxels within `reach` of a point, as slices down, across and out."""
        def cut(v, at):
            v = v.ravel()
            return slice(*np.searchsorted(v, (at - reach, at + reach)))
        return cut(self.y, y), cut(self.x, x), cut(self.z, z)

    def bulges(self, rng):
        """What rounds a puff's skin: great bulges, lesser ones, a little fray."""
        size = self.per
        return sum(noise(self.shape, size * cell, rng) * much
                   for cell, much in ((0.21, 0.030), (0.10, 0.022), (0.045, 0.012)))

    def puffs(self, cloud, bulges, rng):
        """How far in the fog each voxel is (1 a cloud's half width), under 0
        outside. Puffs melt into each other where they meet."""
        deep = np.full(self.shape, -1, F)
        for p in cloud.puffs:
            for x, y, z, r in ((p.x, p.y, p.z, p.r), *lesser(p, rng)):
                # Only as far round it as the fog's soft edge and fray reach.
                j, i, k = near = self.around(x, y, z, r + 0.16)
                d = np.sqrt((self.x[:, i] - x) ** 2 + ((self.y[j] - y) / p.flat) ** 2 + (self.z[..., k] - z) ** 2)
                deep[near] = melt(deep[near], r - d, 0.035)
        return deep + bulges

    def wisps(self, cloud):
        """Thin torn fog, thinning to its ends: how dense it is."""
        out = np.zeros(self.shape, F)
        for w in cloud.wisps:
            k = np.clip((self.x - w.x) / w.across, 0, 1)
            y = w.y + w.down * (2.2 * k - 1.2 * k * k)
            thick = w.thick * (1 - k) ** 0.7 * (0.5 + 0.5 * step(0, 0.2, k)) + 1e-4
            inside = (self.x >= w.x - 0.02) & (self.x <= w.x + w.across)
            d = ((self.y - y) / thick) ** 2 + ((self.z - 0.14) / 0.1) ** 2
            out = np.maximum(out, np.where(inside, np.exp(-1.6 * d) * (1 - k) ** 1.1 * step(-0.02, 0.06, self.x - w.x), 0))
        return out


def slide(a, by, axis):
    """`a` moved by a share of a voxel along `axis`, nothing coming in."""
    i, k = int(np.floor(by)), by - np.floor(by)

    def moved(n):
        out = np.zeros_like(a)
        if abs(n) >= a.shape[axis]:
            return out
        put, take = [slice(None)] * 2, [slice(None)] * 2
        put[axis], take[axis] = (slice(n, None), slice(None, -n or None)) if n >= 0 else (slice(None, n), slice(-n, None))
        out[tuple(put)] = a[tuple(take)]
        return out
    return moved(i) * (1 - k) + moved(i + 1) * k


def sunlight(density, toward, thick):
    """How much light from `toward` (x, y down, z) reaches each voxel."""
    lx, ly, lz = toward
    long = np.sqrt(lx * lx + ly * ly + lz * lz) / abs(ly)
    passed = np.zeros(density.shape[1:], F)
    out = np.empty_like(density)
    for row in range(density.shape[0]):
        passed = slide(slide(passed, lx / ly, 0), lz / ly, 1)
        out[row] = np.exp(-thick * passed)
        passed = passed + density[row] * long
    return out


def seen(density, light, thick):
    """The picture from the front: its light and how much of it covers."""
    ray = thick * density
    before = np.cumsum(ray[..., ::-1], 2)[..., ::-1] - ray
    share = np.exp(-before) * (1 - np.exp(-ray))
    cover = share.sum(2)
    return (share * light).sum(2) / np.maximum(cover, 1e-4), cover
