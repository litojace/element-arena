"""The device of an App Store picture: its shape, and where its screen shows.

Both foreground.py, which builds it, and picture.py, which lays the game's own
capture in it, read it here.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Shape:
    """A device on its long side, in shares of its whole width."""
    ratio: float   # its screen's width to its height
    rim: float     # the dark band round the screen
    corner: float  # how round the screen's corners are

    @property
    def tall(self):
        return (1 - 2 * self.rim) / self.ratio + 2 * self.rim


# The screens the captures are taken at (scenes.ts DEVICES).
SHAPES = {
    "iphone-medium": Shape(2622 / 1206, .011, .062),
    "ipad-13": Shape(2752 / 2064, .027, .014),
}


def stands(v, data):
    """Where the shot's device stands in the world: x, how far off, how wide."""
    away = v.away(data["foot"])
    return v.across(data["x"], away), away, v.span(data["wide"], away)


def top(v, device, data):
    """How high it is: what stands `on` it stands there."""
    return stands(v, data)[2] * SHAPES[device].tall


def box(v, device, data):
    """Its screen in the picture: left, top, right, bottom, in px."""
    shape = SHAPES[device]
    wide = data["wide"] * v.size[0]
    left, foot = data["x"] * v.size[0] - wide / 2, data["foot"] * v.size[1]
    rim = shape.rim * wide
    return left + rim, foot - shape.tall * wide + rim, left + wide - rim, foot - rim


def fits(device, capture):
    """Stops a capture of another screen: it would show stretched."""
    shape, ratio = SHAPES[device], capture.width / capture.height
    if abs(ratio / shape.ratio - 1) > .002:
        raise SystemExit(f"the capture is {capture.size}, {ratio:.3f} to 1: {device}'s screen is {shape.ratio:.3f}")
