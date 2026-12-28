/**
 * Every arm of everyone in a place: those a scene poses, and the rest of them
 * as they hang, lie on a lap or go round a bag (arm-poses.ts). All of them are
 * on their bones, so no shot has an arm of its own making.
 */
import type { CharacterId } from "@arena/shared";
import { atRest } from "./arm-poses";
import type { ArmPose } from "./arms";
import { RESTING, type Armed } from "./resting";
import type { FigurePose } from "./figures";
import type { Placed } from "./stage";

/** An arm with a shoulder of its own is in no body's order: without a layer it
 *  was left out, and Pyranda pushed a nut with nothing. */
function checkLayer({ id }: Placed, { arm, from, layer }: ArmPose) {
  if (from && !layer)
    throw new Error(`${id}'s ${arm}: its own shoulder, and no layer to be in`);
}
const isArmed = (id: CharacterId): id is Armed => id in RESTING;
/** Those of `p`, posed so, with the ones its scene leaves alone. */
export function everyArm(
  p: Placed,
  { facing, only, empty }: FigurePose,
): readonly ArmPose[] {
  const bent = p.arms ?? [];
  for (const pose of bent) checkLayer(p, pose);
  if (facing === "up" || p.clings || p.overLid || !isArmed(p.id)) return bent;
  const rest = atRest(p.id, {
    fromUs: facing === "down",
    ...{ sits: p.sits, hugs: p.holds?.hugged },
    nut: p.id === "pyranda" && !empty,
  });
  return [
    ...bent,
    ...rest.filter(
      ({ arm }) =>
        !bent.some((it) => it.arm === arm) && (!only || only.includes(arm)),
    ),
  ];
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
