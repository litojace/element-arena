// How a boss holds itself in each picture painted from its rig: the raid
// splash (paint_splash.py) and the avatars of the library
// (scripts/avatar-art/paint.py), by the picture's name or number.
import type { CutOrder } from "../boss-redesign/page/cut-boss";

const TWINS = { boss: "storm-twins", design: "plug", finer: 2 } as const;
const [FIZZ, CRACKLE] = [0, 1] as const;
/** Mid-roar: every cord thrown wide. */
const CHEERS = { roarAge: 0.7 };

const LUMIWICK = { boss: "emberwing", design: "hairdo", finer: 2 } as const;

export const POSES: Record<string, CutOrder> = {
  "splash-fizz": {
    ...TWINS,
    cue: { twin: FIZZ, turn: 30, clock: 1, ...CHEERS },
  },
  "splash-crackle": { ...TWINS, cue: { twin: CRACKLE, turn: -30, clock: 1 } },
  "splash-lumiwick": {
    ...LUMIWICK,
    cue: { turn: 40, clock: 0, reduced: false },
  },
  // Combing; a chapter on, its hair won't lie down; beside itself.
  24: { ...LUMIWICK, cue: { turn: 0, clock: 0.18, reduced: false } },
  50: { ...LUMIWICK, cue: { turn: 0, clock: 0, phase: 3 } },
  76: { ...LUMIWICK, cue: { turn: 40, clock: 3 } },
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
