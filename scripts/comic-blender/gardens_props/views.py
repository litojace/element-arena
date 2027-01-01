"""The things that stand in chapter 3's panels by themselves. Each has a view
of its own, the one today's picture was drawn from (paint/gardens-props.ts,
-close.ts, -topiary.ts, -boat.ts), measured in that picture's own pixels, so
that whoever sits on it or leans against it still does."""
from dataclasses import dataclass

from panel_camera import PanelCamera

EYE = 0.65


@dataclass(frozen=True)
class Easel:
    w: int           # the picture's size
    h: int
    horizon: float   # the eye line, down from the picture's top
    away: float      # how far off the thing stands
    k: float = 1.0   # how many of the frame's units one pixel takes
    vanish: float | None = None  # where straight ahead is, across; its middle if unsaid
    top: float = 20.0            # the frame's row its top lies on

    @property
    def left(self):
        return 1800 - (self.w / 2 if self.vanish is None else self.vanish) * self.k

    @property
    def window(self):
        return (self.left, self.left + self.w * self.k, self.top, self.top + self.h * self.k)

    @property
    def camera(self):
        return PanelCamera(eye=EYE, horizon=self.top + self.horizon * self.k)

    def px(self, away=None):
        """What one pixel is, that far off."""
        return self.k * (self.away if away is None else away) / self.camera.focal

    def at(self, x, y, away=None):
        """The point of the world seen at this pixel, that far off."""
        away = self.away if away is None else away
        u = self.px(away)
        middle = self.w / 2 if self.vanish is None else self.vanish
        return (x - middle) * u, away, EYE - (y - self.horizon) * u


EASELS = {
    "roof": Easel(3600, 420, -330, 3.0),
    "rail": Easel(3600, 190, -330, 2.6),
    "hedge": Easel(1840, 520, -42, 3.0, k=0.94, vanish=1910),
    "topiary": Easel(760, 820, 130, 3.0, k=0.68),
    "lantern": Easel(1000, 720, 300, 3.0, k=0.80),
    "table": Easel(560, 260, -520, 3.0, k=0.8),
    "table_plum": Easel(420, 210, -450, 3.0, k=0.8),
    "spout": Easel(760, 560, -160, 2.0, k=0.9),
    "boat_far": Easel(520, 190, -900, 4.0, k=0.75),
    "boat_near": Easel(520, 190, -900, 4.0, k=0.75),
}
LIT_TOO = {"hedge_lit": "hedge", "topiary_lit": "topiary", "lantern_lit": "lantern"}
EASELS |= {lit: EASELS[dark] for lit, dark in LIT_TOO.items()}
WINDOWS = {name: e.window for name, e in EASELS.items()}
VIEWS = {"panel": PanelCamera()}
