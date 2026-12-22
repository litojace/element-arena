import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, hash, type Follow, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { inkPool } from "../../ultimate-fx/ink-pool";
import { SQ } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { standing, throwArm } from "./arms";
import { INK_ON_FLOOR, inkDrops } from "./ink";

/**
 * Ink Strike: all eight arms stab out at once, straight as spears, in a fan
 * over the whole arc, and leave the floor in front wet with ink.
 */
const LASTS = 620;
/** An arm is all the way out this long after it starts (ms). */
const STABS = 70;
/** They let go and slide back from here on (ms). */
const HOLDS = 190,
  BACK = 170;
const ARMS = 8;

const strikeHalf = (a: Ability) => Math.acos(a.arc ?? 0.35);

function strike(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    half = strikeHalf(a),
    // Its ink stays where it was spilled; the arms stay on Shadopus.
    spilled = { x: x0, y: y0 + 16 };
  fx.shake(110, 0.004);
  inkDrops(
    fx,
    x0 + Math.cos(angle) * a.range * 0.7,
    y0 + Math.sin(angle) * a.range * 0.7,
    fx.lavish ? 9 : 5,
    [70, 210],
    { angle, spread: half },
  );
  shot(LASTS, (k) => {
    const body = standing(at, x0, y0),
      ms = k * LASTS;
    inkPool(
      fx,
      {
        ...spilled,
        r: a.range,
        angle,
        half,
        reach: fx.reduced ? 1 : 0.35 + 0.65 * ease(clamp01(ms / 120)),
        seed: 5,
        flat: SQ,
      },
      INK_ON_FLOOR * (1 - smoothstep(0.45, 1, k)),
    );
    // From the back to the front, so the near ones lie over the far ones.
    const arms = Array.from({ length: ARMS }, (_, i) => {
      const t = (i / (ARMS - 1)) * 2 - 1,
        late = 26 * hash(i * 3),
        out = fx.reduced ? 1 : ease(clamp01((ms + 34 - late) / STABS)),
        back = fx.reduced ? 0 : ease(clamp01((ms - HOLDS - late) / BACK));
      return {
        toward: angle + t * half * 0.92,
        out: a.range * (0.84 + 0.1 * hash(i * 7)) * out * (1 - back),
        sway: (i % 2 ? 1 : -1) * 16 * (1 - out + back),
        fade:
          1 -
          smoothstep(0.7, 1, back) -
          (fx.reduced ? smoothstep(0.35, 0.6, k) : 0),
      };
    }).sort((p, q) => Math.sin(p.toward) - Math.sin(q.toward));
    for (const p of arms)
      throwArm(
        fx,
        {
          ...body,
          toward: p.toward,
          out: p.out,
          wide: 6.2,
          bow: 0.22,
          sway: p.sway,
        },
        color,
        Math.max(0, p.fade),
        fx.lavish,
      );
  });
}

export const inkStrike: MoveFx = { cast: strike };
