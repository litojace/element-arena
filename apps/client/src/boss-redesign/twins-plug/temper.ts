// The twins' anger is the one they have had (../twins/temper.ts); here also
// Fizz's free arm: up and waving while nothing is going on.
import { clamp, smooth } from "../kit/color";
import type { TwinCue, TwinPose } from "../../boss-vector-twins";
import { plugIn } from "./finale";
import { TEMPER as KEPT, type TwinTemper } from "../twins/temper";

/** How much of the fade of a twin that is down it keeps. */
const FADES = 0.64;
const WHITE = 0xffffff;
/** How high Fizz's free arm is up, waving: it eases down for whatever comes. */
function waving(q: TwinPose, c: TwinCue) {
  const roars = c.reduced
      ? 0
      : smooth(0, 0.3, c.roarAge) * (1 - smooth(1, 1.5, c.roarAge)),
    busy = Math.max(
      smooth(0, 0.3, clamp(c.windup)),
      1 - smooth(0.7, 1.2, c.castAge),
      roars,
    ),
    // Furious, it waves at nobody any more.
    furious = q.phase === 3 ? (q.turned ?? 1) : 0;
  return c.exposed || c.stagger ? 0 : (1 - busy) * (1 - furious) * (1 - q.gray);
}
export const TEMPER: TwinTemper = {
  ...KEPT,
  // Each chapter has its own drawing: copper would turn muddy under a tint.
  tint: () => WHITE,
  settle(q, c) {
    KEPT.settle(q, c);
    // From how far it has fallen, which the finale lights up again.
    q.wave = waving(q, c);
    plugIn(q, c);
    // Down, today's jelly fades to a half; these bodies are solid, and their
    // cords would show through.
    q.alpha = 1 - (1 - q.alpha) * FADES;
  },
};
