/** A body that gives, for a moment: drawn out along a flight, pressed where it
 *  lands. The rig's own `squash` does it: the head keeps its shape, and the
 *  arms and legs a scene bends hang on that same torso, as long as ever. */
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import { bump, ease } from "./time";

/** For each share it is longer, so much of one narrower; pressed, wider. */
const SPREADS = 0.55;
const given = (s: MoveStage, longer: number) =>
  s.squash(1 - SPREADS * longer, 1 + longer);

/** Drawn out by that share of itself in the middle of those seconds. */
export const drawnOut = (
  s: MoveStage,
  t: number,
  { from, to, by }: { from: number; to: number; by: number },
) => given(s, by * bump(t, from, to));

/** When it hits the ground, how far down it is pressed, and for how long. */
const PRESSED = { by: 0.15, in: 0.034, holds: 0.09, out: 0.17 } as const;
/** Then it bounces, once: when, and how high, in rig units. */
const BOUNCES = { from: 0.1, to: 0.27, high: 2.6, longer: 0.04 } as const;
/** Pressed at `at`, where it lands, and up again. */
export function pressed(s: MoveStage, t: number, at: number) {
  const since = t - at,
    { by, holds, out } = PRESSED,
    down = ease(since, 0, PRESSED.in) * (1 - ease(since, holds, out));
  given(s, BOUNCES.longer * bump(since, out, BOUNCES.to) - by * down);
}
/** How high it is over the ground just then: its body and its `rise` go
 *  up by that; seated legs go with the body. */
export const bounce = (t: number, at: number) =>
  BOUNCES.high * bump(t - at, BOUNCES.from, BOUNCES.to);
