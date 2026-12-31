// Up on its hind legs: the body turned nose up about its hind hips, the
// forelegs reaching out before the stomp.
import { add, vec, type Vec } from "../kit/view";
import { REAR, rearing } from "../cragmuff/rear";
import type { Part } from "../sculpt/scene";
import { growths, type Anger } from "./anger";
import { HIPS, LEG, type Hip } from "./measures";
import { chest, coatParts, legAt } from "./model";
import type { Stuff } from "./palette";
import { put, reared } from "./place";
import { leg } from "./ram";

const TILT = rearing(HIPS.BL);
/** Where a point of the body is once it has reared. */
export const rearedAt = TILT.at;

/** How far each foreleg swings out from straight down (radians): one a little higher. */
const REACH: Record<"FL" | "FR", number> = { FL: 0.95, FR: 1.2 };
/** A foreleg leaves the wool this much lower than when it stands. */
const DROP = vec(0, -4, 4);
const hipUp = (hip: "FL" | "FR") => add(rearedAt(HIPS[hip]), DROP);
/** The hoof of a foreleg held up. */
export function hoofUp(hip: "FL" | "FR"): Vec {
  const { x, y, z } = hipUp(hip),
    long = LEG - 7;
  return vec(
    x,
    y - Math.cos(REACH[hip]) * long,
    z + Math.sin(REACH[hip]) * long,
  );
}
const forelegUp = (hip: "FL" | "FR", m: Stuff): Part[] =>
  leg(hip, LEG, m).map((part) => put(part, hipUp(hip), { tip: -REACH[hip] }));

/** `anger`: what has broken out through its wool. */
export const rearedParts = (m: Stuff, anger?: Anger): Part[] => [
  ...[
    ...coatParts(m, anger),
    ...(anger ? growths(anger, m) : []),
    chest(m),
  ].map((part) => reared(part, HIPS.BL)),
  ...(["BL", "BR"] as Hip[]).flatMap((hip) => legAt(hip, m)),
  ...forelegUp("FL", m),
  ...forelegUp("FR", m),
];
export { REAR };
