"""A cold edge of light on what stands far off in a dark sky, so that the night's tint
does not drown it."""
import courtkit  # noqa: F401
import cv2
import numpy as np
from kinds import THING
from noise import rgb, smooth

from .cloudsea import HIDES

THIN = 16  # what is thinner than so many px (a mast, a rod) is no rock: it stays as it is


def edged(layer, img, colour, strong, wide, all_over=0):
    """`img` with every far rock lit `wide` px in from its outline toward the sky (its
    top and both sides), and `all_over` as much on the whole of it: light added, so its
    form stays. Where clouds hide its foot there is none."""
    thing = ((layer.kind == THING) & (layer.alpha > 0.5)).astype(np.uint8)
    side = round(THIN * layer.scale)
    thing = cv2.morphologyEx(thing, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (side, side)))
    within = cv2.distanceTransform(cv2.copyMakeBorder(thing, 1, 1, 1, 1, cv2.BORDER_REPLICATE), cv2.DIST_L2, 5)[1:-1, 1:-1]
    rim = np.exp(-(within / (wide * layer.scale)) ** 2)
    stands = thing * smooth(HIDES[1], HIDES[0], layer.up())
    light = (strong * rim + all_over) * stands
    return img + light[..., None].astype(np.float32) * rgb(colour) * (1 - img)
