// How a boss holds itself in each picture painted from its rig: the raid
// splash (paint_splash.py) and the avatars of the library
// (scripts/avatar-art/paint.py), by the picture's name or number.
import type { CutOrder } from "../boss-redesign/page/cut-boss";

const PLUGS = { boss: "storm-twins", design: "plug", finer: 2 } as const;
const TWINS = { ...PLUGS, design: "umbrella" } as const;
const [FIZZ, CRACKLE] = [0, 1] as const;
/** Mid-roar: flung open, swinging. */
const CHEERS = { roarAge: 0.7 };

export const POSES: Record<string, CutOrder> = {
  "splash-fizz": {
    ...PLUGS,
    cue: { twin: FIZZ, turn: 30, clock: 1, ...CHEERS },
  },
  "splash-crackle": { ...PLUGS, cue: { twin: CRACKLE, turn: -30, clock: 1 } },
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
