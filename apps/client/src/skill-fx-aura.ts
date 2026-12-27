import type Phaser from "phaser";
import { fxFor, type Fx } from "./fx-engine";
import { lanceWindup, skylineLance } from "./ultimate-fx/skyline-lance";
import { TAU, type FxKit, type HitShot } from "./fx-kits";
import { CRYSTAL_CAGE } from "./ultimate-fx/crystal-cage";
/** Aura's shared hit, for whatever has none of its own, and its ultimates. */
const GLASS = 0xdff4ff;
const PINK = 0xff9be0;
const CYAN = 0x8ff6ff;

function shards(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  o: { angle?: number; spread?: number; power?: number } = {},
) {
  const p = o.power ?? 1;
  fx.burst({
    x,
    y,
    z: 16,
    count: n,
    kind: "debris",
    color: [color, GLASS, 0xb9c8ff],
    angle: o.angle,
    spread: o.spread,
    speed: [80 * p, 260 * p],
    up: [120 * p, 320 * p],
    life: [0.5, 0.9],
    size: [2.5, 4.5],
    grav: 1100,
    bounce: 0.35,
  });
  fx.burst({
    x,
    y,
    z: 16,
    count: Math.ceil(n / 2),
    kind: "spark",
    color: [color, PINK, CYAN],
    angle: o.angle,
    spread: o.spread,
    speed: [120 * p, 380 * p],
    up: [40, 200],
    life: [0.2, 0.4],
    size: [1, 1.5],
    grav: 600,
  });
}
function auraHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  shards(fx, x, y, 8, color, { power: 0.8 });
  shot(fx.reduced ? 140 : 300, (k, x, y) => {
    fx.glow(x, y - 18, 36 * (1 - k * 0.4), color, 0.6 * (1 - k));
    const s = 18 * (1 - k * 0.5);
    fx.g.lineStyle(2, GLASS, 1 - k).strokePoints(
      Array.from({ length: 6 }, (_, j) => ({
        x: x + Math.cos(j * (TAU / 6)) * s,
        y: y - 18 + Math.sin(j * (TAU / 6)) * s,
      })),
      true,
    );
  });
}

export const auraKit: FxKit = {
  zone: { "crystal-cage": CRYSTAL_CAGE.zone },
  windup: {
    "crystal-cage": CRYSTAL_CAGE.windup,
    "skyline-lance": lanceWindup,
  },
  cast: { "crystal-cage": CRYSTAL_CAGE.cast },
  beam: { "skyline-lance": skylineLance },
  hit: { aura: auraHit },
};
