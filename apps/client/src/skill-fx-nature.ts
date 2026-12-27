import type Phaser from "phaser";
import { type Ability } from "@arena/shared";
import { fxFor, type Fx } from "./fx-engine";
import { landmark } from "./fx-bits/landmarks";
import { type Follow, type FxKit, type HitShot, type Shot } from "./fx-kits";
import { LEAF_STORM } from "./ultimate-fx/leaf-storm";
/**
 * The Nature kit (Pangrove and Mossloth): leaf scales, a tongue, seedlings,
 * roots and slowed time.
 * Roots are drawn as real bark (normal blend) with a green rim light; sap
 * is warm gold. Every size comes from the shared abilities, so what players
 * see is what can hit them.
 */
const LEAF = 0x7fcf6a;
const LEAF_DEEP = 0x3f8f4a;
const LEAF_LIGHT = 0xd6f5a8;
const BARK = 0x6b4526;

const leaves = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  speed: [number, number] = [40, 160],
  o: { angle?: number; spread?: number; z?: number } = {},
) =>
  fx.burst({
    x,
    y,
    z: o.z ?? 10,
    count: n,
    kind: "debris",
    color: [LEAF, LEAF_DEEP, LEAF_LIGHT],
    speed,
    up: [60, 180],
    angle: o.angle,
    spread: o.spread,
    life: [0.5, 1],
    size: [2, 3.6],
    grav: 380,
    drag: 2.5,
  });
const pollen = (fx: Fx, x: number, y: number, n: number, color = LEAF_LIGHT) =>
  fx.burst({
    x,
    y,
    z: 10,
    count: n,
    kind: "mote",
    color: [color, 0xffffff],
    speed: [10, 50],
    up: [20, 70],
    life: [0.5, 1.1],
    size: [1, 1.8],
    drag: 2,
  });
/** Mossloth spits the garden's seeds: a small puff at its mouth. */
function spitCast(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    mouth = () =>
      landmark(at, "mossloth", "mouth") ?? {
        x: x + Math.cos(angle) * 24,
        y: y - 14 + Math.sin(angle) * 24,
      },
    from = mouth();
  pollen(fx, from.x, from.y + 14, 3);
  shot(140, (k) => {
    const { x: mx, y: my } = mouth();
    fx.soft(mx, my, 12 * (1 - k * 0.4), LEAF, 0.45 * (1 - k));
    fx.glow(mx, my, 20, color, 0.45 * (1 - k));
  });
}

// ───────────── Hit ─────────────
function natureHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  leaves(fx, x, y, 5, [40, 150]);
  shot(200, (k, x, y) => {
    fx.glow(x, y, 26 * (1 - k * 0.5), color, 0.6 * (1 - k));
    fx.g
      .lineStyle(3 * (1 - k) + 1, LEAF_LIGHT, 0.8 * (1 - k))
      .strokeCircle(x, y, 10 + k * 16);
  });
}

/** Pangrove's armour plates: one cracks off (break) or grows back (grow). */
export function plateFx(
  scene: Phaser.Scene,
  x: number,
  y: number,
  grow: boolean,
) {
  const fx = fxFor(scene);
  if (grow) {
    pollen(fx, x, y - 24, 5);
    return;
  }
  fx.burst({
    x,
    y: y - 20,
    z: 16,
    count: 6,
    kind: "debris",
    color: [LEAF_DEEP, 0xc7e88a, BARK],
    speed: [80, 180],
    up: [80, 200],
    life: [0.4, 0.8],
    size: [2.4, 3.8],
    grav: 700,
  });
}

export const natureKit: FxKit = {
  cast: {
    "leaf-storm": LEAF_STORM.cast,
    overgrowth: spitCast,
  },
  impact: { "leaf-storm": LEAF_STORM.impact },
  hit: { nature: natureHit },
};
