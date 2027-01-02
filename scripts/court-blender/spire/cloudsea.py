"""The clouds round a zone's tower, painted over in the story's soft fog, and how
what stands in them goes out of sight (`Sea`, a zone's own colors)."""
import courtkit  # noqa: F401
import os
from copy import copy
from dataclasses import dataclass

import cv2
import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

# How much of the clouds lies in the shade, the body's own color and the light.
TONES = (6, 52, 98)
# Where a cloud hides a foot (px drawn up), and some way round it.
# A leg thinner than `THIN` gets `WIDE` more on each side, or the cloud at its foot
# would be a wisp. `EVEN`: how far a cloud in a thing's own shadow comes up to
# those in the sun (1: all the way).
HIDES, ROUND, THIN, WIDE, EVEN = (-222, -246, -262, -345), 20, 40, 12, 0.8
# What stands in the clouds goes out of sight before its foot: whole from so high
# up, gone at so low (px drawn up).
SUNK = -262, -345


@dataclass(frozen=True)
class Sea:
    """A zone's own clouds. `bank`: the air of those that hide a foot; the sea's
    shade is as blue as the sky, and a cloud that hides something has to be seen
    as a cloud, so it is paler on its shaded side."""
    air: Air
    bank: Air
    deep: tuple     # the land one sees between them: two colors
    # Far off, behind the platform, the clouds sink into the haze (rows from, to, how
    # much): the fight's title and its clock lie there and have to read.
    haze: str
    far: tuple = (40.0, -70.0, 0.74)
    # And past that, higher up, another color of sky: (color, rows from, to, how much).
    high: tuple | None = None
    # What stands over the clouds they can't veil (drawn px: from here up a little, from
    # there up not at all). They are rendered half as fine as the rest, and would
    # run over a thin post.
    clear: tuple | None = None
    # What stands in the clouds: whole from so high up, gone at so low (drawn px).
    # A tall built thing takes longer over it than a rock: its rows of windows
    # would show a short fade as a cut.
    sunk: tuple = SUNK
    # Amid a broad wall nothing else is near, and a sunk point there takes its color
    # from so far off (px). 0: from nowhere, and it goes dark.
    amid: float = 0
    # Light held inside the clouds, still: where (drawn px), how wide, how strong;
    # and its color.
    inside: tuple = ()
    inner: str = "#ffffff"


def depth(sea, layer):
    """What shows between the clouds: the land, far down and blue."""
    hills = layer.cloudy(210, 3, 3)
    return mix(rgb(sea.deep[0]), rgb(sea.deep[1]), smooth(0.35, 0.75, hills) * 0.8)


def widened(layer, shape, px):
    """A shape grown by so many px on every side."""
    side = 2 * round(px * layer.scale) + 1
    return cv2.dilate(shape.astype(np.float32), np.ones((side, side), np.uint8))


def standing(sea, layer):
    """What stands above the level a zone keeps clear of clouds (`sea.clear`)."""
    return (layer.kind == THING) * smooth(*sea.clear, layer.up())


def round_about(layer, img, there, px):
    """The picture's color round each point, of what is `there`; and how much is."""
    much = layer.blur(there, px)
    return np.stack([layer.blur(img[..., i] * there, px) for i in range(3)], -1) / np.maximum(much, 1e-3)[..., None], much


def sink(sea, layer, img, clouded, keep=0):
    """Rocks and piers thin out downward into what lies round them (`clouded`:
    the picture with its clouds), so that none ends in the air; and how much of
    each point is gone. `keep`: what stays whole though a sunk rock is behind it."""
    thing = (layer.kind == THING).astype(np.float32)
    gone = thing * smooth(*sea.sunk, layer.up())
    round_it = 1 - np.clip(layer.blur(thing, 3) * 4, 0, 1)
    behind, seen = round_about(layer, clouded, round_it, 34)
    if sea.amid and seen.min() < 0.02:
        wider, _ = round_about(layer, clouded, round_it, sea.amid)
        behind = mix(behind, wider, smooth(0.02, 0.004, seen))
    # A thing's edge is half something else, and the pen's line lies outside that.
    here = 1 - keep
    return mix(img, behind, layer.blur(widened(layer, gone, 1.5), 0.8) * here), widened(layer, gone, 3) * here


def evened(layer, clouds):
    """The clouds again, those in the dark halfway up to the rest: the platform's
    shadow lies on some, and there too a bank needs its lit tops. And each
    point's own light against that round it: the clouds' form."""
    flat = copy(clouds)
    near = layer.blur(clouds.lum * clouds.cover, 46) / np.maximum(layer.blur(clouds.cover, 46), 0.05)
    near = np.maximum(near, 0.02)
    flat.lum = clouds.lum / near ** EVEN
    return flat, clouds.lum / near


def bank(layer, form):
    """How much of each point lies where a cloud hides a foot. It ends where
    the cloud's own shape (`form`) does, not in an oval round the stone."""
    up, (a, b, c, d) = layer.up(), HIDES
    thing = (layer.kind == THING).astype(np.float32)
    foot = thing * smooth(a, b, up) * smooth(d, c, up)
    across = np.ones((1, round(THIN * layer.scale)), np.uint8)
    thin = foot * (1 - cv2.morphologyEx(thing, cv2.MORPH_OPEN, across))
    near = np.clip(layer.blur(np.maximum(foot, widened(layer, thin, WIDE)), ROUND) * 2.6, 0, 1.3)
    return np.clip(near, 0, 1) * smooth(0.10, 0.90, near + np.clip(form, 0.5, 1.5) - 1)


def lit_inside(sea, layer, img, cover):
    """The clouds with the light held in them: each tone brighter in its own measure,
    so that a cloud keeps its shape. What stands before them stays as it is."""
    far = lambda x, y, wide: np.hypot(layer.cols() - x, layer.rows() - y) / wide
    light = sum(strong * np.exp(-far(x, y, wide) ** 2) for x, y, wide, strong in sea.inside)
    stands = (layer.kind == THING) * (1 - smooth(HIDES[0], HIDES[1], layer.up()))
    gain = (light * cover * (1 - stands))[..., None] * rgb(sea.inner)
    return 1 - (1 - img) / (1 + gain * img * 4)


def paint(sea, layer, img):
    """The layer with its clouds, and how much of each point they veil."""
    veil = np.zeros(layer.shape, np.float32)
    clouds = fog_brush.read(layer, layer.stem, None) if os.path.exists(fog_brush.path(layer.stem)) else None
    if clouds:
        keep = standing(sea, layer) if sea.clear else 0
        if sea.clear:
            clouds.cover = clouds.cover * (1 - keep)
        img = mix(depth(sea, layer), img, layer.alpha)
        clouded, _ = clouds.over(sea.air, img, 1 - clouds.cover, TONES)
        img, sunk = sink(sea, layer, img, clouded, keep)
        open_sea, _ = clouds.over(sea.air, img, 1 - clouds.cover, TONES)
        even, form = evened(layer, clouds)
        pale, _ = even.over(sea.bank, img, 1 - clouds.cover, TONES)
        img = mix(open_sea, pale, bank(layer, form))
        if sea.inside:
            img = lit_inside(sea, layer, img, clouds.cover)
        # A line shows through thin cloud more than what it is drawn round.
        layer.hidden = np.maximum(smooth(0.05, 0.6, clouds.cover), smooth(0, 0.6, sunk))
        # Rocks stand nearer than that.
        far = sea.far[2] * smooth(sea.far[0], sea.far[1], layer.rows()) * clouds.cover
        img, veil = mix(img, rgb(sea.haze), far), far.astype(np.float32)
        if sea.high:
            colour, low, top, much = sea.high
            over = much * smooth(low, top, layer.rows()) * clouds.cover
            img, veil = mix(img, rgb(colour), over), np.maximum(veil, over)
    return img, veil
