/** One leg the scene bends, laid on the picture: alone, nothing noted down. */
import { hangsDown, stands } from "./lean";
import { drawGrownLeg } from "../props/grown-leg";
import { drawBentLeg } from "../props/leg";
import { farFromMiddle, type ArmOver, type LegLine } from "../props/leg-line";
import { drawSoftLeg, lineOf } from "../props/soft-leg";
import { drawSittingLeg, thighBegins } from "../props/sitting-leg";
import { bendArm, type Point } from "./arms";
import { drawsTorso, onItsTorso } from "./lay-arm";
import { bendLeg, type LegPose } from "./legs";
import { liesWhen } from "./limb-roots";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** So near its middle, against how thick it is, an arm hides the tapered end
 *  of a line that begins there. */
const COVERS = 0.75;
/** Its arms on its bones that lie over its body, from shoulder to elbow and
 *  from elbow to paw. */
const armsOver = (
  studio: Studio,
  p: Placed,
): Record<"upper" | "fore", ArmOver>[] =>
  (p.arms ?? [])
    .filter((pose) => onItsTorso(studio, p, pose))
    .map((pose) => {
      const { from, elbow, paw, wide } = bendArm(studio, p, pose),
        half = wide / 2;
      return {
        upper: { from, to: elbow, half },
        fore: { from: elbow, to: paw, half },
      };
    });
/** Whether an arm on its bones lies over that place, from its elbow to its
 *  paw. */
const armLiesOver = (studio: Studio, p: Placed, at: Point) =>
  armsOver(studio, p).some(
    ({ fore }) => farFromMiddle(at, fore) < 2 * fore.half * COVERS,
  );
export function layLeg(
  studio: Studio,
  p: Placed,
  pose: LegPose,
  on: CanvasRenderingContext2D = studio.c,
): ReturnType<typeof bendLeg> & { line?: LegLine } {
  const leg = bendLeg(studio, p, pose),
    { long: _, ...bent } = leg,
    { who, from: hip, size } = bent,
    overBody = !!pose.near;
  if (pose.seated && pose.toes !== "up") {
    const ahead = bent.paw.x > hip.x ? 1 : -1;
    drawSittingLeg(on, {
      ...{ who, hip, size, ahead, near: overBody },
      covered: armLiesOver(studio, p, thighBegins({ hip, size, ahead })),
    });
  } else {
    const facing = studio.figures.facing(p.id),
      ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
      drawn = { ...bent, lies: liesWhen(overBody), ahead },
      torso = drawsTorso(studio, p),
      isSoft =
        studio.softLegs && ahead && pose.toes !== "up" && hangsDown(p.turn);
    if (!overBody) drawBentLeg(on, drawn);
    else if (isSoft) {
      const under = armsOver(studio, p).flatMap((it) => [it.upper, it.fore]),
        soft = {
          ...{ ...drawn, ahead, soft: true, under },
          falls: !stands(p.turn),
        };
      drawSoftLeg(on, soft, {
        draw: torso,
        bare: { draw: drawsTorso(studio, p, { bare: true }), side: 1 },
      });
      return { ...leg, line: lineOf(soft) };
    } else drawGrownLeg(on, drawn, torso);
  }
  return leg;
}
