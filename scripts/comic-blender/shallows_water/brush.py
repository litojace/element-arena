"""Paints over a drawing of moving water: the coast's warm light, richer
colour, a brush that strays a little, and a thin line where the water ends
(dark water round what is white, the comic's warm pen round the wave)."""
import cv2
import numpy as np

import trailkit  # noqa: F401
from noise import mix, rgb, smooth, to_screen
import world_noise as wn

F = np.float32
WARM = "#fff6e2"  # the day's light (shallows_light.py NEAR_AIR)
SEA = "#94cfca"  # the sea it comes from, as the coast's far layer has it
INK, WATERLINE = (0.16, 0.10, 0.09), "#1f7f99"
WET, SHALLOW = "#7d6a42", "#8fdccb"
PEN = 1.5  # the line's width, in the picture's units


def blur(a, units, scale):
    return cv2.GaussianBlur(a.astype(F), (0, 0), max(0.3, units * scale))


def painted(light, scale, film=0.0, pen=1.0):
    """A render (rows, columns, RGBA, linear, see-through) as it is shown.
    `film`: how far the water has thinned out (breaker.film); `pen`: how
    strong the line where it ends is."""
    light = light.astype(F)
    alpha = np.clip(light[..., 3], 0, 1)
    img = np.clip(to_screen(light[..., :3] / np.maximum(alpha, 1e-3)[..., None]), 0, 1).astype(F)
    img = mix(img, rgb(SEA), 0.20 * smooth(0.80, 0.55, img.min(-1)))  # its white stays white
    img = img * mix(np.ones(3, F), rgb(WARM), 0.55)
    img[..., 0] = np.minimum(img[..., 0], img[..., 1])  # water is never rosy
    # deep shade keeps the sea's colour, never gray
    dark = smooth(0.42, 0.10, img.mean(-1)) * 0.5
    img = mix(img, img * 0.55 + rgb("#2b86a6") * 0.42, dark)
    # white water's shade is the sky's blue, its light a warm cream
    pale = smooth(0.16, 0.05, img.max(-1) - img.min(-1))
    img = mix(img, mix(rgb("#a9d3de"), rgb("#fdfcf2"), smooth(0.60, 0.99, img.mean(-1))), pale * 0.7)
    if film:
        # so thin that the sand under it makes its colour: clear water, then only wet sand
        thin = mix(rgb(WET), rgb(SHALLOW), smooth(0.24, 0.50, alpha))
        img = mix(img, thin, film * smooth(0.72, 0.40, alpha))
        alpha = alpha * (1 - 0.5 * film)
    h, w = alpha.shape
    u, v = np.meshgrid(np.arange(w, dtype=F), np.arange(h, dtype=F))
    stray = lambda seed: (wn.at(u / scale, v / scale, 26, seed, 2) - 0.5) * 2.2 * scale
    img = cv2.remap(img, u + stray(31), v + stray(32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    img = np.clip(img + (img - cv2.GaussianBlur(img, (0, 0), 1.2 * scale)) * 0.45, 0, 1)
    return np.dstack([lined(img, alpha, scale, pen * (1 - film)), alpha])


def lined(img, alpha, scale, strength):
    """The line just inside where the water ends."""
    solid = (alpha > 0.5).astype(np.uint8)
    inside = cv2.distanceTransform(cv2.copyMakeBorder(solid, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1]
    line = np.clip(PEN * scale + 0.9 - inside, 0, 1) * (solid > 0) * smooth(0.75, 0.97, alpha)
    white = smooth(0.66, 0.86, blur(img.min(-1), 1.5, scale))[..., None]
    colour = np.array(INK, F) * (1 - white) + rgb(WATERLINE) * white
    strong = strength * line[..., None] * (0.62 * (1 - white) + 0.50 * white)
    return img * (1 - strong) + colour * strong
