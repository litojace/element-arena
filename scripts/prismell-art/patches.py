"""Fill a hole in a painting with the painting's own patches (PatchMatch,
coarse to fine), each looked for near its own height."""
import cv2
import numpy as np

REACH = 3  # a patch goes this far each side of its middle
AT = [(dy, dx) for dy in range(-REACH, REACH + 1) for dx in range(-REACH, REACH + 1)]
SIZE = 2 * REACH + 1
ROUNDS = (14, 8, 5, 3)  # on each picture, the coarsest first
OFF_HEIGHT = 3.0  # what a pixel up or down costs: a floor changes with depth
OFF_SIDE = 0.05


def halved(picture: np.ndarray, hole: np.ndarray, usable: np.ndarray):
    """All three at half the size; the hole's own pixels are left out."""
    size = (picture.shape[1] // 2, picture.shape[0] // 2)
    small = lambda a: cv2.resize(a, size, interpolation=cv2.INTER_AREA)
    seen = (~hole).astype(np.float32)
    share = small(seen)
    color = small(picture * seen[..., None]) / np.maximum(share, 1e-3)[..., None]
    return color, share < 0.5, small(usable.astype(np.float32)) > 0.99


def filled_in(picture: np.ndarray, hole: np.ndarray, usable: np.ndarray, seed: int = 3) -> np.ndarray:
    """The picture (0 to 255) with its hole filled from its `usable` places."""
    rng = np.random.default_rng(seed)
    sizes = [(picture.astype(np.float32), hole, usable)]
    while len(sizes) < len(ROUNDS):
        sizes.append(halved(*sizes[-1]))
    filled, found = None, None
    for level in range(len(sizes) - 1, -1, -1):
        color, gap, good = sizes[level]
        h, w = gap.shape
        near = np.ones((SIZE, SIZE), np.uint8)
        bad = cv2.dilate((~good | gap).astype(np.uint8), near) > 0
        todo = cv2.dilate(gap.astype(np.uint8), near) > 0
        for side in (np.s_[:REACH], np.s_[-REACH:], np.s_[:, :REACH], np.s_[:, -REACH:]):
            bad[side], todo[side] = True, False
        sy, sx = np.nonzero(~bad)
        if not len(sy):
            raise ValueError(f"no whole patch to fill from at 1/{2**level} of the size")
        ty, tx = np.nonzero(todo)
        if filled is None:
            filled = cv2.inpaint(color.clip(0, 255).astype(np.uint8), gap.astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
            pick = rng.integers(0, len(sy), (h, w))
            fy, fx = sy[pick], sx[pick]
        else:
            up = cv2.resize(filled, (w, h), interpolation=cv2.INTER_CUBIC)
            filled = np.where(gap[..., None], up, color)
            iy = np.minimum(np.arange(h) // 2, found[0].shape[0] - 1)[:, None]
            ix = np.minimum(np.arange(w) // 2, found[0].shape[1] - 1)[None]
            fy = np.clip(found[0][iy, ix] * 2 + np.arange(h)[:, None] % 2, REACH, h - REACH - 1)
            fx = np.clip(found[1][iy, ix] * 2 + np.arange(w)[None] % 2, REACH, w - REACH - 1)
            lost = bad[fy, fx]
            pick = rng.integers(0, len(sy), lost.sum())
            fy[lost], fx[lost] = sy[pick], sx[pick]
        source = np.where(gap[..., None], 0, color).astype(np.float32)

        def cost(y, x):
            total = np.zeros(len(ty), np.float32)
            for dy, dx in AT:
                off = filled[ty + dy, tx + dx] - source[y + dy, x + dx]
                total += (off * off).sum(1)
            away = np.abs(y - ty) * OFF_HEIGHT + np.abs(x - tx) * OFF_SIDE
            return total + len(AT) * 2**level * away

        for turn in range(ROUNDS[len(sizes) - 1 - level]):
            best = cost(fy[ty, tx], fx[ty, tx])

            def offer(y, x):
                y2, x2 = np.clip(y, REACH, h - REACH - 1), np.clip(x, REACH, w - REACH - 1)
                fits = (y2 == y) & (x2 == x) & ~bad[y2, x2]
                price = np.where(fits, cost(y2, x2), np.inf)
                better = price < best
                best[better] = price[better]
                fy[ty[better], tx[better]] = y2[better]
                fx[ty[better], tx[better]] = x2[better]

            for step in (8, 4, 2, 1):
                for dy, dx in ((0, step), (0, -step), (step, 0), (-step, 0)):
                    ny, nx = np.clip(ty + dy, 0, h - 1), np.clip(tx + dx, 0, w - 1)
                    offer(fy[ny, nx] - dy, fx[ny, nx] - dx)
            far = max(h, w)
            while far >= 1:
                offer(*(f[ty, tx] + rng.integers(-far, far + 1, len(ty)) for f in (fy, fx)))
                far //= 2
            total, weight = np.zeros_like(filled), np.zeros((h, w), np.float32)
            trust = 1 / (best + 30 * len(AT))
            my, mx = fy[ty, tx], fx[ty, tx]
            # The last time only a patch's middle counts: sharp again.
            last = level == 0 and turn == ROUNDS[-1] - 1
            for dy, dx in [(0, 0)] if last else AT:
                np.add.at(total, (ty + dy, tx + dx), source[my + dy, mx + dx] * trust[:, None])
                np.add.at(weight, (ty + dy, tx + dx), trust)
            mean = total / np.maximum(weight, 1e-12)[..., None]
            filled = np.where((gap & (weight > 0))[..., None], mean, filled)
        found = fy, fx
    return filled
