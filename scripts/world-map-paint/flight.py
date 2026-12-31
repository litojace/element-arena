"""The clouds the camera flies through between the world and a land's trail.

Run it anywhere:  python <repo>/scripts/world-map-paint/flight.py
Writes painted/flight-<n>.webp: banks of cloud seen from right above, large
and soft, since each one fills the screen as it goes by.
"""
import os

import numpy as np

from brush import F, blur, fbm, hx, mix, ramp, save, smooth

OUT = "painted/"
SIZE = (640, 960)  # height, width: painted at this, saved at two thirds
SEEDS = (5, 17, 29)


def bank(n):
    """Billows heaped round a middle, lit from the upper left; the rim frays
    into wisps and thins to nothing before the picture's edge."""
    r = np.random.default_rng(SEEDS[n])
    h, w = SIZE
    y, x = np.mgrid[0:h, 0:w].astype(F)
    x += (fbm(SIZE, 7, SEEDS[n], 5) - 0.5) * 90
    y += (fbm(SIZE, 7, SEEDS[n] + 1, 5) - 0.5) * 90
    col, alpha = np.broadcast_to(hx("#eef0fa"), (h, w, 3)), np.zeros(SIZE, F)
    puffs = []
    for _ in range(46):
        turn, out = r.uniform(0, 2 * np.pi), r.uniform(0, 1) ** 0.6
        puffs.append((out, w * (0.5 + 0.33 * out * np.cos(turn)), h * (0.5 + 0.31 * out * np.sin(turn))))
    for out, cx, cy in sorted(puffs, reverse=True):  # the middle heaps up nearest to us
        rad = h * r.uniform(0.11, 0.17) * (1.25 - 0.5 * out)
        nx, ny = (x - cx) / rad, (y - cy) / rad
        d = np.hypot(nx, ny)
        a = smooth(1.12, 0.62, d) * (1 - 0.25 * out)
        light = 0.62 - 0.27 * nx - 0.36 * ny - 0.12 * out
        col = mix(col, ramp(light, (0.1, 0.4, 0.66, 0.92), ("#b3bfe4", "#d6dbf3", "#f4f1f8", "#fffdf6")), a)
        alpha = alpha + (1 - alpha) * a
    col = mix(col, blur(col, 13), np.full(SIZE, 0.7, F))
    yy, xx = np.mgrid[0:h, 0:w].astype(F)
    rim = np.hypot((xx / w - 0.5) / 0.5, (yy / h - 0.5) / 0.5)
    wisps = fbm(SIZE, 6, SEEDS[n] + 2, 6)
    alpha = blur(alpha, 5) * smooth(1.0, 0.55, rim + (wisps - 0.5) * 0.9) * smooth(1.0, 0.88, rim)
    save(col, alpha, f"{OUT}flight-{n}.webp", 86, (w * 2 // 3, h * 2 // 3))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for n in range(len(SEEDS)):
        bank(n)
    print("painted", len(SEEDS), "banks of cloud")
