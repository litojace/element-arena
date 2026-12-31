// The sweep as a strand ends: its big claw draws back, then throws a
// crescent of water once round it, all the way out to what it hits.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawSwell } from "./swell";
import { drops, foamRing } from "./water";

export const SWEEP_LIFE = 1.2;
/** How long the crescent takes to go round (s), and how long it is (radians). */
const RUNS = 0.5,
  CRESCENT = 2.7;
const HIGH = 36;
/** How far back the claw is drawn before it swings (radians). */
const DRAWN = 0.7;

/** Highest just behind its head, nothing at its end. */
const crescent = (along: number) =>
  smooth(along / 0.8) * (1 - 0.45 * smooth((along - 0.9) / 0.1));
/** Where its big claw is: on its right, whichever way it looks. */
const clawOf = (stage: Stage) => stage.boss.angle + Math.PI / 2;

export function sweepWarning(stage: Stage, w: RaidWarning) {
  const progress = stage.progress(w),
    u = smooth(progress);
  drawSwell(
    stage,
    {
      x: w.x,
      y: w.y,
      radius: w.radius * 0.9,
      high: 14 * u,
      head: clawOf(stage) - DRAWN * u,
      arc: 1.3 * u,
      shape: crescent,
      seed: w.id,
    },
    // Gone as the crescent leaps from it.
    smooth(u * 3) * smooth((1 - progress) / 0.06),
  );
}
export function drawSweep(stage: Stage, hit: Landing<{ from: number }>) {
  const { cast: c, age, kept } = hit,
    left = leftOf(age, clearsAt(hit, stage.state)),
    u = age / RUNS,
    sheet = 1 - smooth(age / 0.4);
  kept.from ??= clawOf(stage) - DRAWN;
  // The whole of its circle is wet at once.
  if (sheet > 0.01)
    stage.fx.floorSolid
      .fillStyle(0xbff4f6, 0.42 * sheet * left)
      .fillCircle(c.x, c.y, c.radius);
  foamRing(
    stage,
    c.x,
    c.y,
    c.radius,
    9,
    smooth(age / 0.05) * (1 - smooth((age - 0.4) / 0.6)) * left,
    clamp(age / SWEEP_LIFE),
    c.id * 13,
  );
  if (u >= 1.25) return;
  const head = kept.from + (TAU + DRAWN) * Math.min(1, 0.12 + u),
    falls = 1 - smooth((u - 0.8) / 0.4);
  drawSwell(
    stage,
    {
      x: c.x,
      y: c.y,
      radius: c.radius,
      high: HIGH * falls,
      head,
      arc: Math.min(CRESCENT, 0.9 + u * TAU),
      shape: crescent,
      seed: c.id,
    },
    left * smooth((1.25 - u) / 0.2),
  );
  // It throws drops on ahead as it goes.
  for (let i = 0; i < (stage.low ? 2 : 5); i++) {
    const at = (i + 1) / 6,
      since = age - at * RUNS,
      a = kept.from + (TAU + DRAWN) * (0.12 + at);
    drops(
      stage,
      {
        x: c.x + Math.cos(a) * c.radius * 0.94,
        y: c.y + Math.sin(a) * c.radius * 0.94,
        age: since,
        seed: c.id + Math.floor(hash(i) * 90),
      },
      { count: 3, power: 0.55, round: 8, up: 22 },
    );
  }
}
