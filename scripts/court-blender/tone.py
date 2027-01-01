"""A last step of color on a floor's finished picture: slabs that came out grayer or
browner than they should turn toward one color, each as light as it was. What is
far from that color (gold, a dark ring) keeps its own."""
import numpy as np
from noise import rgb, smooth

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)
NEAR, FAR = 0.07, 0.17  # how far from it a color turns in full, and no more at all


def toned(image, toward, how):
    """`image` (rgb, 0 to 1) turned `how` of the way toward `toward`'s color."""
    light = (image @ LUMA)[..., None]
    colour, to = image - light, rgb(toward) - rgb(toward) @ LUMA
    off = np.sqrt(((colour - to) ** 2).sum(-1))
    return np.clip(image + how * smooth(FAR, NEAR, off)[..., None] * (to - colour), 0, 1)
