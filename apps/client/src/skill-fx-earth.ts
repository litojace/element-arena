import type Phaser from "phaser";
import { fxFor } from "./fx-engine";
import type { FxKit, HitShot } from "./fx-kits";
import { SAND, dust, rocks } from "./fx-bits/earth";
import {
  landslideBreaks,
  landslideRuns,
  landslideWindup,
} from "./ultimate-fx/landslide";
import { mountainRises } from "./ultimate-fx/mountain-wake";
/**
 * Earth: the hit any earth move without its own shows, and the ultimates of
 * Terradon and Wombolder (ultimate-fx/). Their skills are in skill-fx/.
 */
function earthHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  _color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  rocks(fx, x, y, 7, [80, 220], [100, 260], { size: [2, 3.5] });
  dust(fx, x, y, 4, [30, 90], { size: [8, 14] });
  shot(fx.reduced ? 120 : 260, (k, x, y) => {
    fx.solid
      .lineStyle(4 * (1 - k), SAND, 0.8 * (1 - k))
      .strokeEllipse(x, y - 14, 20 + k * 40, 16 + k * 30);
  });
}

export const earthKit: FxKit = {
  cast: {
    landslide: landslideRuns,
    "mountain-wake": mountainRises,
  },
  windup: { landslide: landslideWindup },
  impact: {
    landslide: landslideBreaks,
  },
  hit: { earth: earthHit },
};
