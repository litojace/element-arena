"""Sharp peaks along a horizon, snow caught in their gullies: for any place that
sees them far off. A range is laid out in the picture's own units (across, how
high, half how wide at the foot), as the comic's painters do (promenade-
terrace.ts), then stood `away` from the camera."""
import trailkit  # noqa: F401
import cv2
import kit
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth, to_linear

import world_noise as wn

F = np.float32
STEP = 2.2            # picture units from one point of the land to the next


def material():
    m = kit.D.materials.new("snow-peaks")
    n = kit.Nodes(m)
    at = n.add("TexCoord").outputs["Object"]
    grit = n.add("TexNoise", {"Vector": at, "Scale": 0.09, "Detail": 7}).outputs[0]
    n.set("Base Color", n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grit, 0.3, 0.7, 0.86, 1.12)}).outputs[0])
    n.set("Roughness", 0.95)
    n.set("Specular IOR Level", 0.05)
    return m


def heights(u, v, summits, seed):
    n = lambda size, s, octaves=6: wn.at(u, v, size, seed + s, octaves)
    big, mid, fine = n(260.0, 1), n(90.0, 2), n(26.0, 3, 4)
    spur = 1 - np.abs(2 * mid - 1)             # sharp crests, round gullies
    small = 1 - np.abs(2 * fine - 1)
    z = np.zeros_like(u)
    for i, (at, high, wide) in enumerate(summits):
        back = 40 * np.sin(i * 2.3)
        d = np.hypot((u - at) / wide, (v - back) / (0.85 * wide)) * (1 + 0.45 * (mid - 0.5) + 0.30 * (big - 0.5))
        up = np.clip(1 - d, 0, None)
        z = np.maximum(z, high * (up ** 1.10 * (0.70 + 0.34 * spur + 0.10 * small) + 0.02 * up))
    return z, dict(mid=mid, fine=fine, spur=spur)


def stand(camera, summits, row, away, seed, rock, lit, snow="#f2f4ff", line=0.46, deep=330):
    """Their foot on `row`. Rock from `rock` to `lit`; snow lies from about
    `line` of a summit's height up, where it isn't too steep."""
    us, vs = np.arange(-160, 3760, STEP, F), np.arange(-deep, deep * 0.6, STEP * 1.4, F)
    u, v = np.meshgrid(us, vs)
    z, k = heights(u, v, summits, seed)
    z = cv2.GaussianBlur(z.astype(F), (0, 0), 0.7)
    gv, gu = np.gradient(z, STEP * 1.4, STEP)
    flat = 1 / np.sqrt(1 + gv ** 2 + gu ** 2)
    top = max(h for _, h, _ in summits)
    lies = smooth(line - 0.10, line + 0.16, z / top + (k["fine"] - 0.5) * 0.30 + (flat - 0.62) * 0.75 + (0.5 - k["spur"]) * 0.12)
    col = mix(mix(rgb(rock), rgb(lit), smooth(0.35, 0.7, k["mid"] * 0.5 + k["fine"] * 0.5)), rgb(snow), lies)
    z[0] = -deep                               # its near edge hangs to under any eye
    j = away / camera.focal
    x0, y0 = camera.spot(1800, away)
    co = np.stack([(u - 1800) * j + x0, v * j + y0, z * j + camera.eye - (row - camera.horizon) * j], -1).reshape(-1, 3)
    i = np.arange(u.size).reshape(u.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("peaks", co, faces, material(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)
