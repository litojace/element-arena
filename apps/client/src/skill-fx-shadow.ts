import type Phaser from "phaser";
import { fxFor, type Fx } from "./fx-engine";
import { type FxKit, type HitShot } from "./fx-kits";
import { KRAKEN_GRASP } from "./ultimate-fx/kraken-grasp";
/**
 * What shadow has no file of its own for: Shadopus's ultimate, listed here,
 * and the puff of shade on whoever a shadow blow hits. Shade is real dark
 * (normal blend), ghost-light cold teal. Duskveil's and Shadopus's basics and
 * skills are in skill-fx/.
 */
const GHOST = 0x7dffe1;
const PALE = 0xd9fff6;
const SHADE = 0x150b26;
const wisps = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  speed: [number, number] = [10, 40],
) =>
  fx.burst({
    x,
    y,
    z: 8,
    count: n,
    kind: "smoke",
    color: [SHADE, 0x2a1846],
    speed,
    up: [20, 60],
    life: [0.5, 1],
    size: [6, 11],
    drag: 2,
  });
const ghostMotes = (fx: Fx, x: number, y: number, n: number, color = GHOST) =>
  fx.burst({
    x,
    y,
    z: 10,
    count: n,
    kind: "mote",
    color: [color, PALE],
    speed: [10, 50],
    up: [30, 80],
    life: [0.5, 1],
    size: [1, 1.8],
    drag: 2,
  });
function shadowHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  wisps(fx, x, y, 6, [30, 110]);
  ghostMotes(fx, x, y, 6);
  shot(fx.reduced ? 140 : 340, (k, x, y) => {
    const cy = y - 16;
    fx.soft(x, cy, 30 * (1 - k * 0.3), SHADE, 0.45 * (1 - k));
    fx.glow(x, cy, 26 * (1 - k * 0.5), color, 0.6 * (1 - k));
  });
}

export const shadowKit: FxKit = {
  windup: { "kraken-grasp": KRAKEN_GRASP.windup },
  cast: {
    "kraken-grasp": KRAKEN_GRASP.cast,
  },
  impact: {
    "kraken-grasp": KRAKEN_GRASP.impact,
  },
  hit: { shadow: shadowHit },
};
