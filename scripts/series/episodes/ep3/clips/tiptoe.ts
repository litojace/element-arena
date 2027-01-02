/** On tiptoe, from the side: its soles tip up about the toes, which stay where
 *  they are, and its body goes up with them. */
import {
  ANKLE_FLAT,
  HIPS,
  sittingLegs,
  type LegPose,
} from "../../../engine/legs";

/** Its body's rise and its ankles', in rig units, and how far a sole tips, in
 *  radians. */
const TIPTOE = { rises: 2, ankle: 1.6, tips: 0.5 } as const;

/** `k` of the way up: its legs, and how far its `act` moves it up. */
export function onTiptoe(
  facing: "left" | "right",
  k: number,
): { legs: readonly LegPose[]; rise: number } {
  const ahead = facing === "right" ? 1 : -1,
    rise = TIPTOE.rises * k;
  return {
    rise,
    legs: sittingLegs(facing, 0).map((leg) => ({
      ...leg,
      hip: { ...leg.hip, y: HIPS.up - rise },
      foot: { ...leg.foot, y: ANKLE_FLAT - TIPTOE.ankle * k },
      sole: ahead * TIPTOE.tips * k,
      down: true,
    })),
  };
}
