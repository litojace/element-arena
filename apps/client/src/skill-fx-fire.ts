import type Phaser from "phaser";
import { SMOKE } from "./fire/smoke";
import { fxFor, type Fx } from "./fx-engine";
import type { FxKit, HitShot } from "./fx-kits";
import { CHESTNUT_STORM } from "./ultimate-fx/chestnut-storm";
import { SUNFIRE_PILLAR } from "./ultimate-fx/sunfire-pillar";
/**
 * Fire's own: the two fire ultimates, and the hit of whatever burns without
 * one of its own. Cindrake's and Pyranda's moves are in skill-fx/.
 */
const GOLD = 0xffc65a;
const HOT = 0xfff4c8;

function embers(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  spread = 40,
) {
  fx.burst({
    x,
    y,
    z: 6,
    count: n,
    kind: "ember",
    color: [color, GOLD],
    speed: [10, spread],
    up: [60, 160],
    life: [0.6, 1.3],
    size: [0.9, 1.6],
    grav: -40,
    drag: 1.4,
  });
}
function smoke(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  size: [number, number] = [8, 14],
) {
  fx.burst({
    x,
    y,
    z: 14,
    count: n,
    kind: "smoke",
    color: SMOKE[0],
    speed: [5, 30],
    up: [20, 50],
    life: [0.9, 1.6],
    size,
    grav: -10,
    drag: 1.2,
  });
}

function fireHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y,
    z: 20,
    count: 10,
    kind: "flame",
    dotCore: true,
    color,
    speed: [40, 140],
    up: [40, 160],
    life: [0.25, 0.45],
    size: [5, 9],
    drag: 3,
  });
  embers(fx, x, y, 6, color, 70);
  smoke(fx, x, y, 2, [8, 12]);
  shot(fx.reduced ? 140 : 300, (k, x, y) => {
    fx.glow(x, y - 18, 46 * (1 - k * 0.4), color, 0.75 * (1 - k));
    fx.glow(x, y - 18, 16, HOT, Math.max(0, 1 - k * 2.5));
  });
}

export const fireKit: FxKit = {
  zone: {
    "sunfire-pillar": SUNFIRE_PILLAR.zone,
    "chestnut-storm": CHESTNUT_STORM.zone,
  },
  windup: {
    "sunfire-pillar": SUNFIRE_PILLAR.windup,
  },
  cast: {
    "chestnut-storm": CHESTNUT_STORM.cast,
    "sunfire-pillar": SUNFIRE_PILLAR.cast,
  },
  hit: { fire: fireHit },
};
