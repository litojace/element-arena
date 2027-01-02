/** Shot 55: goodbye. The 7 rests a while behind the glass, then the cab starts
 *  to sink; the film cuts before it is 0.15 of a champion down. */
import { alive } from "../../../engine/acting";
import type { ArmPose } from "../../../engine/arms";
import { bump, ease, swings } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { BOLT_UP } from "../plan/moments";
import { coilTail } from "../props/coil-tail";
import { CAB_SUNK } from "../shots/cab-sinks";
import {
  AT_THE_CAB,
  boxInCab,
  FROM_BEHIND,
  riders,
  SECOND_VISITOR,
} from "../shots/second-visitor";
import { BOLT_UPRIGHT } from "../shots/morning";
import { shotOf, type Clip } from "./clip";
import { tailBetween } from "./tail-between";

const SECONDS = 2.3;
/** The doors shut, the 7 is held, and the cab is off, slowly at first. */
const DOORS = [0.05, 0.5] as const,
  SINKS_AT = 1.35,
  /** By then it would be as far down as where it is seen to leave. */
  LEFT_AT = 2.5;
const sunkAt = (t: number) =>
  CAB_SUNK.leaves.to * (Math.max(0, t - SINKS_AT) / (LEFT_AT - SINKS_AT)) ** 2;

/** A raised arm waves; one that hangs stays as it is. */
const RAISED = 90;
const waves = (
  arms: readonly ArmPose[] = [],
  t: number,
  { pace, late }: { pace: number; late: number },
): ArmPose[] =>
  arms.map((it) => {
    if (!it.bones || it.bones.fore < RAISED) return it;
    const { upper, fore } = it.bones,
      far = 17 * ease(t, late, late + 0.3);
    return {
      ...it,
      bones: { upper, fore: fore + far * Math.sin((t - late) * pace) },
    };
  });
/** How each of them waves, and how it breathes. */
const PACE: Partial<Record<Actor["id"], { pace: number; late: number }>> = {
  // (Once, in all that time.)
  mossloth: { pace: 2.9, late: 0.45 },
  pyranda: { pace: 13, late: 0.05 },
  voltkit: { pace: 11, late: 0.15 },
  coilemur: { pace: 12, late: 0 },
};
const moving = (it: Actor, t: number): Actor => {
  const pace = PACE[it.id];
  if (!pace) throw new Error(`Shot 55: nobody said how ${it.id} waves`);
  const arms = waves(it.arms, t, pace);
  return {
    ...it,
    arms,
    act(s) {
      it.act?.(s);
      alive(s, t + pace.late * 5, pace.pace / 4, 0.8);
      if (it.facing === "up") bows(s, 2 * Math.sin(t * 5));
      else {
        tilts(s, 3 * Math.sin(t * (pace.pace / 2) + pace.late * 9));
        // The cab starts: their knees give.
        const sinks = bump(t, SINKS_AT, SINKS_AT + 0.5);
        s.squash(1 + 0.03 * sinks, 1 - 0.06 * sinks);
      }
    },
  };
};
/** Its tail wags behind it, more toward its tip; then it shoots straight up
 *  beside it, like an exclamation point. */
const wagging = (t: number) => {
  const up = ease(t, BOLT_UP.from, BOLT_UP.until),
    over = 0.1 * swings(t, BOLT_UP.until, 13, 4),
    tail = tailBetween(FROM_BEHIND, BOLT_UPRIGHT, up && up + over),
    last = tail.spine.length - 1,
    // Up there only its tip trembles.
    wags = 1 - up;
  return coilTail({
    ...tail,
    spine: tail.spine.map(([x, y, half], i) => {
      const k = (i / last) ** 2;
      return [
        x +
          3 * wags * k * Math.sin(t * 6 - k) +
          1.4 * up * k ** 3 * Math.sin(t * 40),
        y + 8 * wags * k * Math.sin(t * 6 - k),
        half,
      ] as const;
    }),
  });
};

export const GOODBYE: Clip = {
  shot: shotOf(SECOND_VISITOR, 55),
  seconds: SECONDS,
  moves(t, { who }, ready) {
    const sunk = sunkAt(t);
    return {
      state: { sunk, cabDoors: 0.9 * (1 - ease(t, ...DOORS)) },
      box: boxInCab(sunk, AT_THE_CAB),
      who: [
        ...riders(ready, sunk).map((it) => moving(it, t)),
        ...who
          .filter(({ rides }) => !rides)
          .map((it) => ({ ...moving(it, t), before: [wagging(t)] })),
      ],
    };
  },
};
