"""A last step of color on a floor's finished picture: slabs that came out grayer or
browner than they should turn toward one color, each as light as it was, or all a
little darker where warnings have to read on them. What is far from that color
(gold, a dark ring) keeps its own."""
import numpy as np
from noise import rgb, smooth

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)
NEAR, FAR = 0.07, 0.17  # how far from it a color turns in full, and no more at all


def toned(image, toward, how, light_by=1):
    """`image` (rgb, 0 to 1) turned `how` of the way toward `toward`'s color, and
    `light_by` times as light."""
    light = (image @ LUMA)[..., None]
    colour, to = image - light, rgb(toward) - rgb(toward) @ LUMA
    off = np.sqrt(((colour - to) ** 2).sum(-1))
    near = smooth(FAR, NEAR, off)[..., None]
    return np.clip((image + how * near * (to - colour)) * (1 + (light_by - 1) * near), 0, 1)
