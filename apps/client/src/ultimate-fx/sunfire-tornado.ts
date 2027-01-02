import type Phaser from "phaser";
import { smoothstep } from "../animation/fade-curves";
import { FIRE } from "../fire/tones";
import { STAND_STEP, UNDER_STAND, type Fx } from "../fx-engine";
import { standHidingNoOne } from "./fighter-spots";
import { HEAVY, fireTornado, type Tornado, type Wake } from "./fire-tornado";
import { viewTop } from "./view-top";

/**
 * Sunfire Pillar's tornado from its first turn high up to its last: it gathers
 * over the aim, drills down, stands, and lets go of the floor. How it looks is
 * `fire-tornado.ts`'s; this says when.
 */
/** How it is at one moment: its end so high (px), or `risen`, that share of
 * the way to the top of the picture. */
interface Stage extends Pick<Tornado, "pointed" | "wide" | "alpha"> {
  tip?: number;
  risen?: number;
}
interface Spot {
  x: number;
  y: number;
  radius: number;
  id: number;
}

/** Its foot is this far in front of the middle (a share of the radius): it is
 * round, so the lava shows all about it. */
const FOOT = 0.1;
export const footOf = (z: { y: number; radius: number }) =>
  z.y + z.radius * FOOT;

/** Its end hangs this high as the cast begins, and as it lets go (px). */
const HANGS = { from: 330, to: 235 };
/** It drills down in the last of its warning (seconds). */
const DRILLS = 0.2;
/** How long before its zone ends it lets go (s), how far it has risen by then,
 * and how long it takes for the rest (s). */
const LETS_GO = { before: 0.26, risen: 0.4, rest: 0.34 };

/** Called, `k` of the cast: high up the fire gathers and begins to turn. */
export const gathering = (k: number, reduced: boolean): Stage => ({
  tip: HANGS.from + (HANGS.to - HANGS.from) * k,
  ...{ pointed: 1, wide: 0.5 + 0.35 * k },
  alpha: smoothstep(0, 0.45, k) * (reduced ? 0.5 : 1),
});
/** `left` seconds of its warning, `k` of it over: its end drills down. */
export function drilling(left: number, k: number, reduced: boolean): Stage {
  const d = reduced ? 1 : Math.max(0, 1 - left / DRILLS);
  return {
    ...{ tip: HANGS.to * (1 - d * d), pointed: 1, wide: 0.85 + 0.15 * d },
    alpha: reduced ? 0.5 + 0.5 * k : 1,
  };
}

/** How far it is on its way up, as its zone's last moments go by: 0 to 1. */
export const lettingGo = (left: number) =>
  smoothstep(0, 1, 1 - left / LETS_GO.before);
/** It burns, for `t` seconds now and `left` more. */
export function standing(t: number, left: number, reduced: boolean): Stage {
  if (reduced) return { tip: 0, pointed: 0 };
  return {
    ...unwinding(lettingGo(left) * LETS_GO.risen),
    // It has just come down: its end spreads on the floor.
    ...(t < 0.09 ? { pointed: 1 - smoothstep(0, 0.09, t) } : {}),
  };
}
/** Its zone is over, for `t` seconds now; nothing once it is gone. */
export function leaving(t: number, reduced: boolean): Stage | undefined {
  const k = t / (reduced ? 0.25 : LETS_GO.rest);
  if (k >= 1) return;
  if (reduced) return { tip: 0, pointed: 0, alpha: 1 - k };
  return unwinding(LETS_GO.risen + (1 - LETS_GO.risen) * k);
}
/** It lets go of the floor and unwinds upward: `k` of the way. */
const unwinding = (k: number): Stage => ({
  risen: k ** 1.5,
  pointed: smoothstep(0, 0.35, k),
  wide: 1 + 0.2 * k,
  alpha: 1 - smoothstep(0.5, 1, k),
});

/** Draws it over (x, y) as `stage` says, whoever is behind it seen in front of
 * it. `wake` is the way its foot came. */
export function sunfireTornado(
  fx: Fx,
  scene: Phaser.Scene,
  { x, y, radius: r, id }: Spot,
  { tip = 0, risen = 0, ...how }: Stage,
  wake?: Wake,
) {
  const top = viewTop(scene, y),
    foot = footOf({ y, radius: r }),
    end = tip + risen * (foot - top),
    half = r * HEAVY.crown * 0.8,
    stands = standHidingNoOne(fx.fighters(), foot, {
      ...{ left: x - half, right: x + half, top, bottom: foot - end },
    }),
    before = fx.stand(stands),
    behind = fx.stand(stands - STAND_STEP);
  // With its end up in the air, a shot passes under it.
  if (!end)
    fx.hidesShots({
      ...{ x, y: stands, half: r * HEAVY.foot, high: stands - top },
    });
  fireTornado(fx, behind, before, {
    ...{ shape: HEAVY, x, foot, r, top, seed: id, tones: FIRE, ...how },
    tip: end,
    before: (seconds) =>
      wake && !fx.reduced ? wake.before(seconds) : { x, y },
    time: fx.reduced ? 0 : fx.time,
    depth: fx.standDepth(stands) - UNDER_STAND,
  });
}
