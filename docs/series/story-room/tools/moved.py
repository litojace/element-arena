"""Show where a mended clip differs from the approved take.

Usage: python3 moved.py approved.mp4 mended.mp4

Both clips must start at the same picture. Prints each stretch of pictures
that differ: first and last second, the largest changed area as a percentage
of the picture, and its box in film pixels (1080 x 1920). The size alone
proves nothing: a night's shade can give 2 %, a foot far away nearly nothing.
Look at every stretch side by side before a yes.
"""

import subprocess
import sys

import numpy as np

FPS = 30
W, H = 360, 640
SCALE = 1080 // W
MIN_STEP = 30  # of 255, smallest change of color that counts
MIN_AREA = 15  # changed pixels, below this it is compression
MAX_GAP = 3  # pictures, a longer pause starts a new stretch


def pictures(path):
    """Yield every picture of a clip as a small RGB array."""
    command = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}:flags=area"]
    command += ["-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    size = W * H * 3
    with subprocess.Popen(command, stdout=subprocess.PIPE) as reader:
        while len(data := reader.stdout.read(size)) == size:
            yield np.frombuffer(data, np.uint8).reshape(H, W, 3).astype(np.int16)
    if reader.returncode:
        sys.exit(f"moved.py: ffmpeg could not read {path}")


def changes(approved, mended):
    """Yield (picture, changed pixels, box) for every picture that differs."""
    pairs = zip(pictures(approved), pictures(mended), strict=True)
    for number, (old, new) in enumerate(pairs):
        ys, xs = np.where(np.abs(old - new).max(2) > MIN_STEP)
        if len(xs) > MIN_AREA:
            yield number, len(xs), (xs.min(), xs.max(), ys.min(), ys.max())


def stretches(found):
    """Join neighboring pictures into [first, last, largest area, box]."""
    joined = []
    for number, area, (x0, x1, y0, y1) in found:
        if joined and number - joined[-1][1] <= MAX_GAP:
            first, _, most, box = joined[-1]
            box = (min(box[0], x0), max(box[1], x1), min(box[2], y0), max(box[3], y1))
            joined[-1] = [first, number, max(most, area), box]
        else:
            joined.append([number, number, area, (x0, x1, y0, y1)])
    return joined


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    try:
        found = stretches(changes(sys.argv[1], sys.argv[2]))
    except ValueError:
        sys.exit(f"moved.py: {sys.argv[1]} and {sys.argv[2]} differ in length")
    for first, last, area, box in found:
        x0, x1, y0, y1 = (int(side) * SCALE for side in box)
        share = 100 * area / (W * H)
        print(f"{first / FPS:7.2f}-{last / FPS:.2f}  {share:5.2f} %  x {x0}-{x1}  y {y0}-{y1}")
    print(len(found), "stretches")


if __name__ == "__main__":
    main()
