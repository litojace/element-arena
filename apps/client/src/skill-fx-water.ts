import type Phaser from "phaser";
import { fxFor, type Fx } from "./fx-engine";
import { ease, type FxKit, type HitShot } from "./fx-kits";
import { whiteout, whiteoutWindup } from "./ultimate-fx/whiteout";
/**
 * What a hit of water throws off: droplets that splash and fall. Glacelle's
 * and Tidefin's own moves are in skill-fx/, her ultimate in ultimate-fx/.
 */
const FOAM = 0xf2fdff;

function splash(
  fx: Fx,
  x: number,
  y: number,
  color: number,
  n: number,
  power = 1,
) {
  fx.burst({
    x,
    y,
    z: 8,
    count: n,
    kind: "drop",
    color: [color, FOAM, color],
    speed: [40 * power, 180 * power],
    up: [140 * power, 360 * power],
    life: [0.45, 0.8],
    size: [1.6, 3],
    grav: 1100,
    bounce: 0.15,
    drag: 1,
  });
  fx.burst({
    x,
    y,
    z: 10,
    count: Math.ceil(n / 3),
    kind: "smoke",
    color: FOAM,
    speed: [20, 60 * power],
    up: [10, 40],
    life: [0.4, 0.7],
    size: [6, 10],
    drag: 2,
  });
}
// ───────────── Water hits ─────────────
function waterHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  splash(fx, x, y, color, 10, 0.9);
  shot(fx.reduced ? 140 : 340, (k, bodyX, bodyY) => {
    fx.glow(bodyX, bodyY - 18, 34 * (1 - k * 0.4), color, 0.45 * (1 - k));
    fx.shockwave(x, y, 40 * ease(k), k, FOAM, 5);
  });
}

export const waterKit: FxKit = {
  zone: { whiteout },
  windup: { whiteout: whiteoutWindup },
  hit: { water: waterHit },
};
