/**
 * Which arms the film draws itself (HANDOVER.md, "One order"): those a scene
 * bends, both of one who hugs a bag, and the near one of whoever is seen from
 * the side, which in the game's picture has no fur at the shoulder. So each
 * arm that lies over a body is solid, and drawn in one way.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import type { CharacterId } from "@arena/shared";
import { type ArmPart, type ArmPose } from "./arms";
import { RESTING } from "./resting";
import type { FigurePose } from "./figures";
import type { Placed } from "./stage";

const BOTH: readonly ArmPart[] = ["armL", "armR"];
/** One round the bag: from the side the far one reaches round it from behind
 *  the body (figure.ts has the order). */
function hugging(arm: ArmPart, facing: FigurePose["facing"]): ArmPose {
  const fromUs = facing === "down",
    left = arm === "armL";
  return {
    ...{ arm, paw: "hugs", layer: fromUs ? "belly" : "own" },
    elbow: fromUs ? (left ? 1 : -1) : facing === "right" ? 1 : -1,
  };
}
const resting = (facing: "left" | "right"): ArmPose => ({
  arm: "armR",
  paw: "rests",
  elbow: facing === "right" ? 1 : -1,
});
/** Those of `p`, posed so, with the ones its scene leaves to the rig. */
export function everyArm(
  p: Placed,
  { facing, only }: FigurePose,
): readonly ArmPose[] {
  const bent = p.arms ?? [];
  if (facing === "up" || p.clings || p.overLid || !(p.id in RESTING))
    return bent;
  const left = BOTH.filter(
    (arm) =>
      !bent.some((it) => it.arm === arm) &&
      (!only || only.includes(arm as Part)),
  );
  if (p.holds?.hugged)
    return [...bent, ...left.map((arm) => hugging(arm, facing))];
  if (facing === "down" || !left.includes("armR")) return bent;
  return [...bent, resting(facing)];
}
interface Cast {
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
}
/** A place's stage, everyone in it with all of those arms. */
export const withEveryArm = <T extends Cast>(stage: T): T => ({
  ...stage,
  placedAt: (t: number) =>
    stage
      .placedAt(t)
      .map((p) => ({ ...p, arms: everyArm(p, stage.poseAt(t, p.id)) })),
});
