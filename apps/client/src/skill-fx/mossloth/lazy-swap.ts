import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { broadLeaf } from "../../ultimate-fx/broad-leaf";
import { SQ, footShade } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { shedsMoss } from "./sheds";

/**
 * Lazy Swap: at both ends big leaves stand folded shut, and fall open with
 * the other one inside. The swap is at once, so they only ever open.
 */
const FEET = WORLD_ART.fighterFeet;
const LASTS = 520;
/** Shut this long, wide open by the next (ms): nobody stays covered. */
const SHUT = 50;
const OPEN = 230;
/** The leaves by angle, the ones behind first; how long each is. */
const LEAVES = [
  { a: -2.1, long: 62 },
  { a: -1.0, long: 60 },
  { a: Math.PI, long: 58 },
  { a: 0, long: 58 },
  { a: 2.15, long: 52 },
  { a: 0.95, long: 50 },
];

function opens(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    foot = y + FEET - 2;
  shot(fx.reduced ? 320 : LASTS, (k) => {
    const ms = k * LASTS,
      fade = 1 - smoothstep(0.6, 1, k);
    footShade(fx, x, foot, 60, 0.7 * fade);
    LEAVES.forEach(({ a, long }, i) => {
      const t = fx.reduced
          ? 1
          : ease(clamp01((ms - SHUT - i * 6) / (OPEN - SHUT))),
        // From closed over whoever is inside to flat on the floor.
        tilt = -0.2 + (Math.PI / 2 + 0.15) * t,
        out = Math.sin(tilt) * long,
        up = Math.cos(tilt) * long,
        root = {
          x: x + Math.cos(a) * 15,
          y: foot + Math.sin(a) * 11,
        },
        g = t > 0.96 ? fx.floorSolid : fx.stand(foot + Math.sin(a) * 14);
      broadLeaf(
        g,
        root.x,
        root.y,
        { x: Math.cos(a) * out, y: Math.sin(a) * out * SQ - up },
        {
          x: -Math.sin(a) * 19 + Math.cos(a) * 5 * (1 - t),
          y: Math.cos(a) * 19 * SQ * t - 4 * (1 - t),
        },
        { light: 0.55 + 0.35 * Math.cos(a + 2.4) },
        fade,
      );
    });
  });
}

export const lazySwap: MoveFx = { cast: shedsMoss, impact: opens };
