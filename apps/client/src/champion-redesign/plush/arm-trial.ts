import type { CharacterId } from "@arena/shared";
import type { Redesign } from "../registry";
import { castHandsOf, seatsOf, type ArmRest } from "./arm-rest";
import { POLISHED } from "./index";
import { HANGING } from "./limb-motion";

/**
 * DEMO ONLY (the owner, 23 Dec: too many of the new champions fold their paws
 * on the belly). Two other ways to rest the arms, on four champions, to choose
 * from: "down" hangs everyone's the same way, "own" gives each its own pose.
 */
const DOWN: ArmRest = {
  front: {
    spine: [
      [116, 123, 7.6],
      [126, 130, 7.8],
      [132, 141, 7.4],
      [134, 151, 8.4],
      [133.6, 158, 6.6],
    ],
    wrist: 0.62,
  },
  side: {
    spine: [
      [105, 123, 7.8],
      [104, 133, 8],
      [101, 143, 7.4],
      [98, 152, 8.4],
      [96, 158.4, 6.6],
    ],
    wrist: 0.62,
  },
};
/** The same under a bracer: a sleeve ends above it. */
const BRACED: ArmRest = {
  front: { ...DOWN.front, wrist: 0.66, cuff: 0.44 },
  side: { ...DOWN.side, wrist: 0.66, cuff: 0.44 },
};
type Trial = Partial<Record<CharacterId, ArmRest>>;
const TRIALS = {
  down: { voltkit: DOWN, cindrake: BRACED, terradon: DOWN, lumoth: DOWN },
  own: {
    // Small fists out from the body, elbows bent: about to run.
    voltkit: {
      front: {
        spine: [
          [116, 123, 7],
          [129, 128, 7],
          [140, 137, 6.4],
          [143, 147, 7.6],
          [140, 154, 6.4],
        ],
        wrist: 0.62,
      },
      side: {
        spine: [
          [104, 123, 7.4],
          [112, 133, 7.4],
          [110, 144, 6.8],
          [99, 148, 7.8],
          [92, 146, 6.4],
        ],
        wrist: 0.64,
      },
      far: {
        spine: [
          [88, 124, 7],
          [78, 131, 7],
          [70, 140, 6.4],
          [64, 147, 7.4],
          [60, 150, 6],
        ],
        wrist: 0.64,
      },
    },
    // Fists on its hips.
    cindrake: {
      front: {
        spine: [
          [117, 122, 6.8],
          [132, 126, 7.2],
          [145, 136, 7],
          [138, 147, 7],
          [126, 151, 7.4],
        ],
        wrist: 0.76,
        cuff: 0.54,
      },
      side: {
        spine: [
          [103, 123, 7.6],
          [115, 129, 7.6],
          [121, 139, 7],
          [112, 148, 7],
          [101, 149, 7.2],
        ],
        wrist: 0.76,
        cuff: 0.54,
      },
    },
    // Heavy arms hang to the ground, claws and all.
    terradon: {
      front: {
        spine: [
          [115, 124, 9],
          [129, 131, 9.6],
          [136.6, 142.6, 9.4],
          [138.4, 153, 10.6],
          [136.6, 160.4, 8.2],
        ],
        wrist: 0.6,
        claws: 6,
      },
      side: {
        spine: [
          [104, 124, 9],
          [101, 135, 9.8],
          [96.6, 144.6, 9.2],
          [91.4, 153.6, 10.6],
          [88.8, 160, 8.2],
        ],
        wrist: 0.6,
        claws: 6,
      },
      far: {
        spine: [
          [90, 125, 9],
          [81, 133, 8.8],
          [75, 143, 8.4],
          [71, 151, 9.4],
          [69, 156.6, 7.6],
        ],
        wrist: 0.6,
        claws: 6,
      },
    },
    // Shy: arms held close, paws turned out.
    lumoth: {
      front: {
        spine: [
          [115, 123, 7],
          [125, 131, 7],
          [129, 142, 6.2],
          [135, 150, 6.4],
          [145, 151, 5.8],
        ],
        wrist: 0.58,
      },
      side: {
        spine: [
          [104, 123, 7.2],
          [104, 133, 7.2],
          [103, 143, 6.4],
          [96, 151, 6.6],
          [86, 151, 6],
        ],
        wrist: 0.58,
      },
      far: {
        spine: [
          [88, 125, 7],
          [79, 134, 7],
          [74, 143, 6.2],
          [67, 149, 6.4],
          [59, 149, 5.8],
        ],
        wrist: 0.58,
      },
    },
  },
} satisfies Record<string, Trial>;
export type ArmTrial = keyof typeof TRIALS;

/** Its joints, the far arm's in profile where that arm grows. */
function jointsWith({ pivots }: Redesign, { far }: ArmRest) {
  if (!far) return pivots;
  const [[x, y]] = far.spine;
  return {
    ...pivots,
    left: { ...pivots?.left, armL: [x, y] },
  } satisfies Redesign["pivots"];
}

/**
 * The four champions, their arms resting as `trial` has them. `oneDrawing`:
 * the resting arm is the raised one too, with no drawing of its own.
 */
export function trialCast(
  trial: ArmTrial,
  oneDrawing = false,
): Partial<Record<CharacterId, Redesign>> {
  return Object.fromEntries(
    Object.entries(TRIALS[trial] as Trial).map(([id, rest]) => {
      const design = POLISHED[id as CharacterId]!;
      const turned: Redesign = {
        ...design,
        ...HANGING,
        raisedArms: oneDrawing ? undefined : true,
        pivots: jointsWith(design, rest),
        armSeat: seatsOf(rest),
        castHand: castHandsOf(rest),
        draw: (ctx) => design.draw({ ...ctx, rest }),
      };
      return [id, turned];
    }),
  );
}
