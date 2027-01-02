"""The avenue's glass vault from outside, running across the picture: rows of
panes between ribs, a gilt finial on each rib."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
from panel_camera import PanelCamera
from promenade.props import gilt

COURSES = (0, 0.2, 0.42, 0.66, 1)


@dataclass(frozen=True)
class Vault:
    camera: PanelCamera
    eaves: float                # the rows its eaves and its ridge show on
    ridge: float
    near: float = 21.0          # how far its near eaves are, how far back its ridge
    deep: float = 5.0
    rib: float = 150            # a rib's step across the picture
    first: int = -4
    last: int = 30

    def _level(self, row, away):
        return self.camera.eye + (self.camera.horizon - row) * away / self.camera.focal

    def on(self, unit, t):
        """A point of it: across the picture at its eaves, up its curve (0 to 1)."""
        a = t * math.pi / 2
        y = self.near + self.deep * (1 - math.cos(a))
        low, top = self._level(self.eaves, self.near), self._level(self.ridge, self.near + self.deep)
        return (unit - 1800) * self.near / self.camera.focal, y, low + (top - low) * math.sin(a)

    def panes(self, s, glass):
        """`glass(i, j)`: what the pane of bay i, course j is made of."""
        for i in range(self.first, self.last):
            for j, (a, b) in enumerate(zip(COURSES, COURSES[1:])):
                s.use(glass(i, j))
                u0, u1 = i * self.rib, (i + 1) * self.rib
                s.sheet([[self.on(u0, a + (b - a) * k / 4), self.on(u1, a + (b - a) * k / 4)] for k in range(5)])

    def ribs(self, s):
        s.use(gilt())
        lift = lambda p: (p[0], p[1] - 0.03, p[2] + 0.02)
        for i in range(self.first, self.last + 1):
            s.tube([lift(self.on(i * self.rib, k / 16)) for k in range(17)], 0.045, 8)
            s.lathe([(0.05, 0.0), (0.03, 0.06), (0.075, 0.13), (0.075, 0.17), (0.02, 0.25)], 14, self.on(i * self.rib, 1))
        for t in COURSES:
            s.tube([lift(self.on(self.first * self.rib, t)), lift(self.on(self.last * self.rib, t))], 0.055 if t in (0, 1) else 0.028, 8)
