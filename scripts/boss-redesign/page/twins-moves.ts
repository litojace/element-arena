// The Storm Twins' moves as the battle tells their rig about them
// (raid-storm-twins-art.ts), both of them at once.
import type { VectorTwinLook } from "../../../apps/client/src/boss-vector-twins-rig";
import { share, windUp, type Move } from "./moves";

/** Afloat, nothing going on. */
export const AT_REST: VectorTwinLook = {
  twin: 0,
  x: 0,
  y: 0,
  angle: 0,
  clock: 0,
  phase: 1,
  reduced: false,
  gilded: false,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  down: false,
  downAge: 0,
  dead: false,
  deadAge: 0,
};
/** Half the way from one twin to the other when they stand together. */
export const APART = 62;

const attack = (kind: string, seconds = 2.2): Move<VectorTwinLook> => ({
  seconds,
  cue: (t) => windUp(kind, t, 1.2),
});
/** An attack they hold on to each other for. */
const together = (kind: string): Move<VectorTwinLook> => {
  const alone = attack(kind);
  return {
    ...alone,
    cue: (t) => ({ ...alone.cue(t), tied: share(t, 0, 0.5) }),
  };
};
export const MOVES: Record<string, Move<VectorTwinLook>> = {
  idle: { seconds: 3.2, cue: () => ({}) },
  link: together("link-beam"),
  chain: attack("chain-lightning"),
  static: attack("static-field"),
  rush: attack("twin-rush"),
  polarity: { seconds: 5, cue: (t) => ({ marked: t }) },
  thunderclap: attack("thunderclap"),
  mirror: attack("mirror-charge"),
  short: together("short-circuit"),
  "new phase": { seconds: 1.8, cue: (t) => ({ roarAge: t }) },
  // Caught out, and back on its guard.
  exposed: {
    seconds: 2,
    cue: (t) =>
      t < 1.5
        ? { exposed: true, caught: { now: true, age: t } }
        : { caught: { now: false, age: t - 1.5 } },
  },
  stagger: {
    seconds: 2,
    cue: (t) => ({ stagger: true, caught: { now: true, age: t } }),
  },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  down: { seconds: 2, cue: (t) => ({ down: true, downAge: t }) },
  defeat: { seconds: 3, cue: (t) => ({ dead: true, deadAge: t }) },
};
