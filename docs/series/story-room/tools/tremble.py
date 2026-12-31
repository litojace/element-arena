"""Find things that stand still in the room but tremble while the camera moves.

Usage: python3 tremble.py clip.mp4 [start seconds] [end seconds]

Follows small textured patches from each picture to the next. A camera move
gives every patch nearly the same step each time. A trembling corner steps to
and fro: its change of step flips sign from picture to picture. Prints the
places where that happens at least MIN_FLIPS times within WINDOW pictures.
Figures and flames can show up too: look at each place before calling it a
fault. A clean result doesn't replace looking at the background.
"""

import subprocess
import sys

import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

FPS = 30
W, H = 720, 1280
HALF = 10  # half a patch, px
REACH = 9  # farthest step followed, px
GRID = 20  # px between patches
MIN_JERK = 1.2  # px, smallest change of step that counts
MIN_FLIPS = 4
MIN_DETAIL = 25  # strength of the weaker direction of a patch
MIN_BALANCE = 0.08  # its share of the whole
WINDOW = 12  # pictures
CELL = 60  # px, places closer than this are reported as one
MAX_ERROR = 0.35  # mismatch left after following, as a share of the patch's own contrast


def pictures(path, start, end):
    """Yield the clip's gray pictures from start to end (seconds)."""
    cut = ["-ss", str(start)] + (["-t", str(end - start)] if end else [])
    pipe = subprocess.Popen(
        ["ffmpeg", "-v", "error", *cut, "-i", path, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
        stdout=subprocess.PIPE,
    )
    while len(raw := pipe.stdout.read(W * H)) == W * H:
        yield np.frombuffer(raw, np.uint8).reshape(H, W).astype(np.float32)


def corners(img):
    """Grid points whose patch can be placed in both directions.

    Along a straight edge, however it leans, a patch can slide unnoticed. So
    the weaker of the two directions of its detail has to be strong enough.
    """
    gy, gx = np.gradient(img)
    edge = HALF + REACH + 1
    found = []
    for y in range(edge, H - edge, GRID):
        for x in range(edge, W - edge, GRID):
            at = (slice(y - HALF, y + HALF + 1), slice(x - HALF, x + HALF + 1))
            xx, yy, xy = (gx[at] ** 2).mean(), (gy[at] ** 2).mean(), (gx[at] * gy[at]).mean()
            weaker = (xx + yy) / 2 - np.hypot((xx - yy) / 2, xy)
            if weaker > MIN_DETAIL and weaker > MIN_BALANCE * (xx + yy):
                found.append((y, x))
    return found


def peak(a, b, c):
    """Where between -0.5 and 0.5 the lowest point of three samples lies."""
    d = a - 2 * b + c
    return 0.0 if d <= 0 else float(np.clip((a - c) / (2 * d), -0.5, 0.5))


def follow(img, other, y, x):
    """Step (dy, dx) of the patch at y, x from img to other, or None if lost."""
    patch = img[y - HALF : y + HALF + 1, x - HALF : x + HALF + 1]
    r = HALF + REACH
    views = sliding_window_view(other[y - r : y + r + 1, x - r : x + r + 1], patch.shape)
    cost = ((views - patch) ** 2).mean((2, 3))
    j, i = np.unravel_index(cost.argmin(), cost.shape)
    if not (0 < j < 2 * REACH and 0 < i < 2 * REACH) or cost[j, i] > (MAX_ERROR * patch.std()) ** 2:
        return None
    return (
        j - REACH + peak(cost[j - 1, i], cost[j, i], cost[j + 1, i]),
        i - REACH + peak(cost[j, i - 1], cost[j, i], cost[j, i + 1]),
    )


def jerks(path, start, end):
    """(picture, y, x, axis, change of step) wherever the step changes by MIN_JERK or more."""
    before = now = None
    for n, after in enumerate(pictures(path, start, end)):
        if before is not None:
            for y, x in corners(now):
                back, on = follow(now, before, y, x), follow(now, after, y, x)
                if back and on:
                    for axis in (0, 1):
                        change = on[axis] + back[axis]
                        if abs(change) >= MIN_JERK:
                            yield n - 1, y, x, axis, change
        before, now = now, after


def places(found):
    """Group jerks by place and keep those that go to and fro."""
    cells = {}
    for n, y, x, axis, change in found:
        kept = cells.setdefault((y // CELL, x // CELL, axis), {})
        if abs(change) > abs(kept.get(n, 0)):
            kept[n] = change
    for (cy, cx, axis), by_picture in cells.items():
        ns = sorted(by_picture)
        flips = [b for a, b in zip(ns, ns[1:]) if b - a <= 2 and by_picture[a] * by_picture[b] < 0]
        run = [f for f in flips if sum(0 <= g - f < WINDOW or 0 <= f - g < WINDOW for g in flips) >= MIN_FLIPS]
        if run:
            size = max(abs(by_picture[f]) for f in run)
            yield run[0], run[-1], cx * CELL, cy * CELL, "across" if axis else "down", len(run), size


if __name__ == "__main__":
    start = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
    end = float(sys.argv[3]) if len(sys.argv) > 3 else None
    rows = sorted(places(jerks(sys.argv[1], start, end)))
    for a, b, x, y, way, count, size in rows:
        print(f"{start + a / FPS:7.2f}-{start + b / FPS:.2f}  x {x} y {y}  {way:6}  {count} flips, up to {size:.1f} px")
    print(f"{len(rows)} places")
