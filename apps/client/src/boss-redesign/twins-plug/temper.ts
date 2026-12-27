// The twins' anger is the one they have had (../twins/temper.ts); here also
// Fizz's free arm: up and waving while nothing is going on.
import { clamp, smooth } from "../kit/color";
import { TEMPER as KEPT, type TwinTemper } from "../twins/temper";

/** How much of the fade of a twin that is down it keeps. */
const FADES = 0.64;
const WHITE = 0xffffff;
export const TEMPER: TwinTemper = {
  ...KEPT,
  // Each chapter has its own drawing: copper would turn muddy under a tint.
  tint: () => WHITE,
  settle(q, c) {
    KEPT.settle(q, c);
    // Down, today's jelly fades to a half; these bodies are solid, and their
    // cords would show through.
    q.alpha = 1 - (1 - q.alpha) * FADES;
    const busy = Math.max(
      smooth(0, 0.3, clamp(c.windup)),
      1 - smooth(0.7, 1.2, c.castAge),
      c.reduced ? 0 : 1 - smooth(1, 1.5, c.roarAge),
    );
    q.wave =
      c.down || c.dead || c.exposed || c.stagger || q.phase === 3
        ? 0
        : 1 - busy;
  },
};
