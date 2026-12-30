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

const isArmed = (id: CharacterId): id is Armed => id in RESTING;
/** Pyranda's body from the front has a chestnut on it, for both its paws: left
 *  there with a paw elsewhere, nothing holds it. (Its bag, hugged, is over it.) */
const hasLooseNut = (p: Placed, { facing, only, empty }: FigurePose) =>
  p.id === "pyranda" &&
  facing === "down" &&
  !empty &&
  (!only || only.includes("body")) &&
  !p.holds?.hugged &&
  Boolean(p.arms?.length);
/** Those of `p`, posed so, with the ones its scene leaves alone. */
export function everyArm(p: Placed, pose: FigurePose): readonly ArmPose[] {
  const { facing, only, empty } = pose,
    bent = p.arms ?? [];
  if (hasLooseNut(p, pose))
    throw new Error(
      `${p.id} has its chestnut on its belly, and ${bent.map(({ arm }) => arm).join(" and ")} elsewhere: pose it \`empty\``,
    );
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
