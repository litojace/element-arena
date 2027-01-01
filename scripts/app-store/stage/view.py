"""One App Store picture's camera: the painted place's own, so what stands in
front of it stands in it.

Every place was painted through a level camera (den-blender/room.py,
comic-blender/panel_camera.py). Level means that a figure standing upright is
parallel to the picture: nothing leans and nothing is squashed. A world unit is
about one champion tall; x runs right, y away from us, z up.
"""
from dataclasses import dataclass

SIZES = {"iphone-medium": (2622, 1206), "ipad-13": (2752, 2064)}


@dataclass(frozen=True)
class View:
    size: tuple     # the picture, in px
    focal: float    # the painting's units one world unit takes, one unit away
    axis: float     # the painting's column straight ahead
    horizon: float  # the painting's row at our eyes' height
    eye: float      # how high our eyes are
    left: float     # the painting's column at the picture's left edge
    top: float      # the painting's row at its top edge
    wide: float     # how many of the painting's units it is wide

    @property
    def unit(self):
        """Pixels to one of the painting's units."""
        return self.size[0] / self.wide

    @property
    def tall(self):
        return self.size[1] / self.unit

    def box(self):
        """What the picture shows of the painting: left, top, right, bottom."""
        return self.left, self.top, self.left + self.wide, self.top + self.tall

    def away(self, foot):
        """How far off the floor is at this height of the picture (0 top, 1 bottom)."""
        below = self.top + foot * self.tall - self.horizon
        if below <= 0:
            raise ValueError(f"the picture's {foot:.2f} is over the horizon ({(self.horizon - self.top) / self.tall:.2f}): nothing stands there")
        return self.focal * self.eye / below

    def across(self, x, away):
        """The world's x at this fraction of the picture's width, so far off."""
        return (self.left + x * self.wide - self.axis) / self.focal * away

    def span(self, share, away):
        """The world's length that shows as this share of the picture's width."""
        return share * self.wide / self.focal * away

    def seen(self, x, y, z):
        """Where a point of the world shows, in the picture's px."""
        return (self.axis + self.focal * x / y - self.left) * self.unit, (self.horizon + self.focal * (self.eye - z) / y - self.top) * self.unit


def view(place, device):
    if device not in SIZES:
        raise ValueError(f'no picture size "{device}": it has {", ".join(SIZES)}')
    w, h = SIZES[device]
    crop = place["crop"][device]
    lens = {k: place[k] for k in ("focal", "axis", "horizon", "eye")}
    made = View(size=(w, h), left=crop["middle"] - crop["wide"] / 2, top=crop["top"], wide=crop["wide"], **lens)
    x0, x1, r0, r1 = place["window"]
    l, t, r, b = made.box()
    if l < x0 or r > x1 or t < r0 or b > r1:
        raise ValueError(f"{device} looks past the painting: it wants {l:.0f}..{r:.0f} by {t:.0f}..{b:.0f} of {place['window']}")
    return made
