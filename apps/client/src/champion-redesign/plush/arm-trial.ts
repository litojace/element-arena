import type { CharacterId } from "@arena/shared";
import type { Redesign } from "../registry";
import { BRACED, DOWN, OWN } from "./arm-poses";
import { castHandsOf, seatsOf, type ArmRest } from "./arm-rest";
import { POLISHED } from "./index";
import { HANGING, HANGING_LOW, LOW_PAWS, ONE_HANGS } from "./limb-motion";

/**
 * DEMO ONLY (the owner, 23 Dec: too many of the new champions fold their paws
 * on the belly). Two other ways to rest the arms, to choose from: "down" hangs
 * four champions' the same way, "own" gives each its own pose.
 */
const TRIALS = {
  down: { voltkit: DOWN, cindrake: BRACED, terradon: DOWN, lumoth: DOWN },
  own: OWN,
} satisfies Record<string, Partial<Record<CharacterId, ArmRest>>>;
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
 * Voltkit's string of firecrackers hangs over its forearm: from the paw it
 * would reach the floor, and be lost on the jacket.
 */
const SEATS: Partial<Record<CharacterId, Redesign["armSeat"]>> = {
  voltkit: {
    down: { rest: [135, 139], raised: [113.8, 156], turn: 95, over: true },
  },
};

/** How they move, from how the same champion moves its folded paws. */
const hanging = ({ limbSwing, propArm }: Redesign) =>
  propArm
    ? ONE_HANGS
    : limbSwing === LOW_PAWS.limbSwing
      ? HANGING_LOW
      : HANGING;

/**
 * The champions of `trial`, their arms resting as it has them. `oneDrawing`:
 * the resting arm is the raised one too, with no drawing of its own.
 */
export function trialCast(
  trial: ArmTrial,
  oneDrawing = false,
): Partial<Record<CharacterId, Redesign>> {
  return Object.fromEntries(
    Object.entries(TRIALS[trial]).map(([id, rest]) => {
      const design = POLISHED[id as CharacterId]!;
      const turned: Redesign = {
        ...design,
        ...hanging(design),
        ...(oneDrawing && { raisedArms: undefined }),
        pivots: jointsWith(design, rest),
        // What holds something casts from there, and says itself where.
        ...(!design.propArm && {
          armSeat: { ...seatsOf(rest), ...SEATS[id as CharacterId] },
          castHand: castHandsOf(rest),
        }),
        draw: (ctx) => design.draw({ ...ctx, rest }),
      };
      return [id, turned];
    }),
  );
}
