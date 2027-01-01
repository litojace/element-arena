"""The lily pond, a square-shouldered oval in the picture itself
(scenery/paint/mirror-garden-pool.ts): every point of it is looked up on the
ground, so it lies on the comic's own rows from either side."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import numpy as np
import still_water
import world_noise as wn
from glass_town.stone import polished
from kinds import THING
from kit import Shape
from panel_camera import PanelCamera

BLOCKS, POWER = 44, 2 / 2.6


@dataclass(frozen=True)
class Pool:
    camera: PanelCamera
    x: float
    y: float
    rx: float
    ry: float
    rim: float          # how wide its marble lip shows, across
    slant: float        # how much flatter than it is wide the lip lies
    size: float = 1.0   # how small the world is built
    level: float = 0.010  # the water's, held over the lawn by the lip

    def seen(self, turn, out, grow=0.0):
        """A point of the picture: round it, `out` from its middle (0) to its edge (1)."""
        c, s = np.cos(turn), np.sin(turn)
        fit = lambda v: np.sign(v) * np.abs(v) ** POWER
        return self.x + fit(c) * (self.rx + grow) * out, self.y + fit(s) * (self.ry + grow * 0.62 / self.slant) * out

    def ground(self, unit, row, z=0.0):
        away = self.camera.away_at(row, z)
        return self.camera.spot(unit, away)

    def inside(self, unit, row):
        return (abs((unit - self.x) / self.rx) ** 2.6 + abs((row - self.y) / self.ry) ** 2.6) ** (1 / 2.6)

    def lip(self):
        """Blocks of marble cut to the curve, and the wall under them."""
        s, high = Shape("coping", 7), 0.058 * self.size
        # the picture squeezes the oval's ends: blocks of one length as they show
        fine = np.linspace(0, math.tau, 2881)
        u, v = self.seen(fine, 1.0)
        run = np.concatenate([[0], np.cumsum(np.hypot(np.diff(u), np.diff(v) * self.slant))])
        turn = lambda share: float(np.interp(share % 1 * run[-1], run, fine))
        for b in range(BLOCKS):
            s.use(polished(b))
            turns = [turn((b + 0.012 + 0.976 * i / 10) / BLOCKS) for i in range(11)]
            ring = lambda grow, z: [(*self.ground(*self.seen(t, 1.0, grow)), z) for t in turns]
            top, over = high, 0.05 * self.rim
            rows = [ring(0, 0.0), ring(0, top - 0.006 * self.size), ring(over, top), ring(self.rim - over, top), ring(self.rim, top - 0.006 * self.size), ring(self.rim, 0.0)]
            s.sheet([[tuple(float(v) for v in p) for p in row] for row in rows], smooth=False)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def water(self, **stuff):
        """Clear to its floor of pale tiles at the edge, the sky's own light on it."""
        level = self.level * self.size
        turn = np.linspace(0, math.tau, 900)[None]
        out = np.linspace(0.0, 1.02, 260)[:, None]
        unit, row = self.seen(turn, out)
        x, y = self.ground(unit, row, level)
        depth = np.clip((1.0 - np.broadcast_to(out, x.shape)) * 2.2, 0.0, 1) * 0.085 + 0.012
        # nets of light on the floor, drawn out where we see it flat
        k = 1 / self.size
        bent = wn.at(x * k, y * k, 0.9, 77, 3) - 0.5
        net = np.abs(wn.at(x * k + bent, y * k + bent, 0.42, 91, 3) - 0.5)
        caught = np.clip(1 - net / 0.030, 0, 1) * 0.34
        still_water.over("pond", x, y, np.full_like(x, level), depth, caught, still_water.mirror("pond", **stuff))
