/** One leg the scene bends, laid on the picture: alone, nothing noted down. */
import { drawBentLeg, drawGrownLeg } from "../props/leg";
import { drawSittingLeg, thighBegins } from "../props/sitting-leg";
import { bendArm, type Point } from "./arms";
import { drawsTorso } from "./lay-arm";
import { bendLeg, type LegPose } from "./legs";
import { liesWhen } from "./limb-roots";
import { legIsOver, onItsTorso, wearsCoat } from "./on-its-torso";
import type { Placed } from "./stage";
import type { Studio } from "./studio";
import { clamp } from "./time";

/** So near its middle, against how thick it is, an arm hides the tapered end
 *  of a line that begins there. */
const COVERS = 0.75;
/** Whether an arm on its bones lies over that place, from its elbow to its
 *  paw. */
function armLiesOver(studio: Studio, p: Placed, at: Point) {
  return (p.arms ?? []).some((pose) => {
    if (!onItsTorso(studio, p, pose)) return false;
    const { elbow, paw, wide } = bendArm(studio, p, pose),
      way = { x: paw.x - elbow.x, y: paw.y - elbow.y },
      along =
        ((at.x - elbow.x) * way.x + (at.y - elbow.y) * way.y) /
        (way.x ** 2 + way.y ** 2),
      k = clamp(along);
    return (
      Math.hypot(at.x - elbow.x - way.x * k, at.y - elbow.y - way.y * k) <
      wide * COVERS
    );
  });
}
export function layLeg(
  studio: Studio,
  p: Placed,
  pose: LegPose,
  on: CanvasRenderingContext2D = studio.c,
) {
  const leg = bendLeg(studio, p, pose),
    { long: _, ...bent } = leg,
    { who, from: hip, size } = bent,
    overBody = legIsOver(studio, p, pose);
  if (pose.seated && pose.toes !== "up") {
    const ahead = bent.paw.x > hip.x ? 1 : -1;
    drawSittingLeg(on, {
      ...{ who, hip, size, ahead, near: !!pose.near },
      underHem: !!pose.near && !!p.coatOverLegs && wearsCoat(studio, p),
      covered: armLiesOver(studio, p, thighBegins({ hip, size, ahead })),
    });
  } else {
    const facing = studio.figures.facing(p.id),
      ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
      drawn = { ...bent, lies: liesWhen(overBody), ahead };
    if (overBody) drawGrownLeg(on, drawn, drawsTorso(studio, p));
    else drawBentLeg(on, drawn);
  }
  return leg;
}
