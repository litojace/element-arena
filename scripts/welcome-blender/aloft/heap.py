"""One cloud, of the same fog as chapter 4's (comic-blender/fog.py): a relief
of heaped rounds stood up to face us."""
import math
from dataclasses import dataclass, replace

import comickit  # noqa: F401
import numpy as np
from heights_hours import SUNRISE
from measure import DeckCamera
from panel_camera import HORIZON_ROW

CAMERA = DeckCamera(focal=58000.0)  # from very far, so that each is seen straight on wherever it is in the picture
AWAY = 800.0
LENGTH = 1.05                       # a cloud length (fog.Room), in Blender's units
SIDE = 640                          # a relief's pixels, up and across
FOOT = 1.0                          # where a cloud stands in its relief, in cloud lengths
OVER_OUR_SHOULDER = (-0.50, 0.42, -0.76)  # from the right as the sun is, but from our side: behind them, only their rims would be lit


@dataclass(frozen=True)
class Heap:
    """`rounds` in a row over `wide` cloud lengths either way, the greatest
    `big` in the middle; `deep`: it goes on down instead of ending in a foot."""
    seed: int
    rounds: int = 7
    wide: float = 1.45
    big: float = 0.66
    deep: bool = False

    @property
    def reach(self):
        return 2 * self.wide + 2.1

    def relief(self):
        """How far it stands out toward us; far under where there is none."""
        r = np.random.default_rng(self.seed)
        up, across = np.mgrid[0:SIDE, 0:SIDE] / SIDE * self.reach
        across = across - self.reach / 2
        high = np.full((SIDE, SIDE), -2.0)
        for i in range(self.rounds):
            x = self.wide * (2 * (i + r.uniform(0.25, 0.75)) / self.rounds - 1)
            big = self.big * (1 - 0.4 * abs(x) / self.wide) * r.uniform(0.80, 1.20)
            middle = FOOT + big * r.uniform(0.35, 1.05)
            over = np.maximum(up - middle, 0) if self.deep else up - middle
            d = np.hypot((across - x) / 1.10, over) / big
            high = np.maximum(high, np.where(d < 1, 1.15 * big * np.sqrt(np.clip(1 - d * d, 0, 1)), 1.3 * big * (1 - d)))
        return high if self.deep else high - 1.8 * np.clip(FOOT + 0.12 - up, 0, None)

    def stand(self, unit, row, size=1.0, across=190):
        """Its foot in the middle at this place of the picture."""
        import fog
        name, long = f"heap-{self.seed}", LENGTH * size
        room = fog.Room(long=long, reach=self.reach)
        half, foot = (self.wide + 0.95) * long, 0.0 if self.deep else 0.3 * long
        box = (-half, foot, 0.0, half, (FOOT + 3.4 * self.big) * long, 1.5 * long)
        o = fog.stand(name, fog.picture(name, self.relief()), room, box, across, 0.42, 0.34, fog.Vapor(thick=26.0, forward=0.2))
        x, y = CAMERA.spot(unit, AWAY)
        o.location = x, y, CAMERA.eye + (HORIZON_ROW - row) * AWAY / CAMERA.focal - FOOT * long
        o.rotation_euler = math.pi / 2, 0, 0


def light():
    replace(SUNRISE, sun=(OVER_OUR_SHOULDER, *SUNRISE.sun[1:])).light()
