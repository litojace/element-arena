// How a boss holds itself in each avatar of the library painted from its rig
// (scripts/avatar-art/paint.py), by the avatar's number.
import type { CutOrder } from "../boss-redesign/page/cut-boss";

const TWINS = { boss: "storm-twins", design: "umbrella", finer: 2 } as const;
const [FIZZ, CRACKLE] = [0, 1] as const;
/** Mid-roar: flung open, swinging. */
const CHEERS = { roarAge: 0.7 };

export const POSES: Record<string, CutOrder> = {
  25: { ...TWINS, cue: { twin: FIZZ, turn: 0, clock: 1 } },
  26: { ...TWINS, cue: { twin: CRACKLE, turn: 0, clock: 1 } },
  51: { ...TWINS, cue: { twin: FIZZ, turn: -30, clock: 1, ...CHEERS } },
  52: {
    ...TWINS,
    cue: {
      twin: CRACKLE,
      turn: 24,
      clock: 1,
      windKind: "link-beam",
      windup: 0.8,
    },
  },
};
