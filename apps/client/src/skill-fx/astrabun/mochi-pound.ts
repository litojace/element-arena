import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, hash } from "../../fx-kits";
import { aimedAway } from "../../fx-bits/aimed";
import type { MoveFx } from "../move";
import { FEET, flour, flouredFan, lump, stretch } from "./dough";
import { BARREL, flourTrail, grip, heldEnd, mallet } from "./mallet";
import { FLOURED } from "../../floor-marks/looks/settled";

/**
 * Mochi Pound: "Three mallet pounds. The third stuns and knocks back." The
 * mallet is down on a lump of dough the moment it hurts, the flour of its swing
 * still in the air: the dough is squashed flat, sticks to the wood in strings
 * as the mallet lifts, and plumps up again. Each pound has more dough under
 * it than the one before.
 */
const LIFTS = 0.11,
  LASTS = 0.62,
  /** Seconds till the flour of the swing has come down after it. */
  SWEPT = 0.14;
/** How far back over its shoulder it swung from, and lifts to after (rad). */
const RAISED = 1.3,
  LIFTED = 0.36;
/** How far ahead of the rabbit the swing turns about (px). */
const TURNS = 22;
/** The dough's half width at each pound (px). */
const DOUGH = [23, 30, 39];
/** How far out it leaves flour, of that. */
const DUSTED = 1.35;

/**
 * Which pound of the chain this is, for its size alone. The server's own
 * count comes with its burst, after a cast this phone has already predicted.
 */
const chains = new WeakMap<
  Phaser.Scene,
  Map<string, { step: number; at: number }>
>();
function nextPound(scene: Phaser.Scene, who: string, a: Ability, now: number) {
  const all =
      chains.get(scene) ?? new Map<string, { step: number; at: number }>(),
    was = all.get(who),
    goesOn =
      was &&
      was.step < (a.strikes?.length ?? 1) &&
      now - was.at <= (a.chainWindow ?? 0) * 1000,
    step = goesOn ? was.step + 1 : 1;
  chains.set(scene, all.set(who, { step, at: now }));
  return step;
}

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    // Copied: `at` hands out the fighter's own live place.
    here = { ...(at?.() ?? { x, y }) },
    step = nextPound(scene, at?.id ?? "", a, fx.time),
    half = DOUGH[Math.min(step, DOUGH.length) - 1],
    spread = Math.acos(a.arc ?? 0.3),
    reach = a.range * 0.7,
    spot = {
      x: here.x + Math.cos(angle) * reach,
      y: here.y + FEET + Math.sin(angle) * reach,
    },
    // On a block the dough and the mallet meet on its top.
    foot = fx.resting(spot, half),
    // Behind whoever stands on the spot: never over a face.
    behind = spot.y - 10,
    seed = hash(x + y * 3) * 60,
    once = { landed: false };
  const pounds = (k: number) => {
    // The dough lies where it was pounded; paws and reach go with the rabbit.
    const now = at?.() ?? here,
      t = k * LASTS,
      up = smoothstep(LIFTS, 0.32, t),
      gone = 1 - smoothstep(0.42, LASTS, t),
      // Flat under the blow, then it plumps up, and past, and settles.
      flat = (1 - smoothstep(LIFTS, 0.28, t)) * smoothstep(-0.03, 0.02, t),
      high = half * (0.62 - 0.44 * flat),
      wide = half * (1 + 0.3 * flat),
      wood = 1 - smoothstep(0.26, 0.38, t),
      raised = LIFTED * ease(up),
      // Overhead it is behind the rabbit too, wherever the blow is aimed.
      overhead = Math.min(behind, now.y + FEET - 12),
      long = reach - TURNS,
      /** Where a point of the swing is, `far` px from its turning point. */
      on = (way: number, far: number) => ({
        x: foot.x + Math.cos(angle) * (Math.cos(way) * far - long),
        y:
          foot.y -
          half * 0.2 -
          BARREL.long +
          Math.sin(angle) * (Math.cos(way) * far - long) -
          Math.sin(way) * far,
      }),
      head = on(raised, long),
      // The barrel is across the handle, its lower end the one that pounds.
      axis = Math.atan2(
        Math.sin(angle) * Math.sin(raised) + Math.cos(raised),
        Math.cos(angle) * Math.sin(raised),
      ),
      face = {
        x: head.x + Math.cos(axis) * BARREL.long,
        y: head.y + Math.sin(axis) * BARREL.long,
      };
    if (!once.landed) {
      once.landed = true;
      fx.shake(110 + 30 * step, 0.003 + 0.001 * step);
      // Flour knocked out of the dough stays on the floor when that has gone.
      fx.mark({ look: FLOURED, ...spot, r: half * DUSTED });
    }
    flouredFan(
      fx,
      now,
      a.range,
      angle,
      spread,
      color,
      smoothstep(-0.03, 0.03, t) * (1 - smoothstep(0.2, 0.5, t)),
    );
    fx.shadeLayer(foot)
      .fillStyle(0x17132b, 0.26 * gone)
      .fillEllipse(foot.x + 2, foot.y + half * 0.16, wide * 2.3, half * 0.8);
    lump(
      fx.stand(behind),
      foot,
      wide,
      high,
      color,
      gone * smoothstep(-0.03, 0.03, t),
    );
    // Strings from the dough up to the wood, thinner till they part.
    if (up > 0 && !fx.reduced)
      for (let i = 0; i < 1 + step; i++) {
        const off = (i - step / 2) * 8;
        stretch(
          fx.stand(behind),
          { x: foot.x + off * 1.5, y: foot.y - high * 0.6 },
          { x: face.x + off * 0.8, y: face.y },
          4.2 * (1 - up) + 0.4,
          color,
          wood * (1 - smoothstep(0.75, 1, up)),
        );
      }
    // The way it came down hangs a moment: the blow is as quick as the press.
    if (!fx.reduced)
      flourTrail(
        fx.stand(overhead),
        on,
        RAISED * (1 - smoothstep(0, SWEPT, t)),
        0,
        long,
        1 - smoothstep(SWEPT * 0.4, SWEPT, t),
      );
    if (wood > 0.5) at?.swings?.();
    const hand = grip(at, now),
      shows = wood * smoothstep(-0.04, 0.01, t);
    mallet(fx.stand(behind), hand, head, axis, color, shows);
    // Its barrel is behind who it pounds; its end is in the paw before the
    // rabbit, but where the blow is aimed away.
    if (!aimedAway(angle)) heldEnd(fx.solid, hand, head, shows);
    flour(
      fx,
      { x: foot.x, y: foot.y + 2 },
      half * 1.7,
      4.5 + step,
      fx.lavish ? 4 + 2 * step : 2 + step,
      k,
      color,
      seed,
    );
  };
  // It comes down from above: on a block, it lands on top of it.
  fx.from(
    () => spot,
    () => shot(LASTS * 1000, pounds),
  );
};
/** The dough and its flour are the blow: `cast` has drawn them. */
const drawnByCast = () => undefined;

export const mochiPound: MoveFx = {
  cast,
  impact: drawnByCast,
  hit: drawnByCast,
};
