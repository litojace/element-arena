/**
 * Whether a forearm folded in before one who faces us is whole, for
 * check-order.mts: every spot of it, its line too, over the belly, over what
 * it hugs, over feet raised with their soles to us. Those feet once cut its
 * outer edge off (29 Dec). Only the scarf and the other arm may lie over it.
 */
import type { Arms } from "../props/arms";
import { distance, isNear, SAME_COLOR, type Look } from "./alone";
import { bendArm, type ArmPose, type BentArm, type Point } from "./arms";
import { foldsIn } from "./front-arms";
import { layArm } from "./lay-arm";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** From one spot looked at to the next, in rig units: about half a line. */
const STEP = 0.4;
/** Two edges that run into each other are off by so much, in rig units. */
const EDGE = 0.15;
/** Where three edges meet a spot or two is a mix of them all. */
const MEET = 2;
/** Solid paint, of 255. */
const SOLID = 250;
export interface Lap {
  arm: ArmPose["arm"];
  spots: number;
  covered: number;
}

const farFrom = ({ elbow, paw, wide }: BentArm, spot: Point) =>
  distance(spot, elbow, paw) > wide;
/** Whether that color shows there, or right beside it. */
const showsBy = (
  look: Look,
  { x, y }: Point,
  own: ArrayLike<number>,
  by: number,
) =>
  [
    [0, 0],
    [by, 0],
    [-by, 0],
    [0, by],
    [0, -by],
  ].some(([dx, dy]) => {
    const now = look({ x: x + dx, y: y + dy });
    return !!now && isNear(now, own, SAME_COLOR);
  });
/** Every spot near that forearm. */
function* spotsNear(arm: BentArm, step: number) {
  const { elbow, paw, wide } = arm;
  for (
    let y = Math.min(elbow.y, paw.y) - wide;
    y < Math.max(elbow.y, paw.y) + wide;
    y += step
  )
    for (
      let x = Math.min(elbow.x, paw.x) - wide;
      x < Math.max(elbow.x, paw.x) + wide;
      x += step
    )
      if (!farFrom(arm, { x, y })) yield { x, y };
}
export function measureLaps(
  studio: Studio,
  arms: Arms,
  p: Placed,
  picture: (p: Placed, draw: () => void) => Look,
  whole: Look,
): Lap[] {
  const { figures } = studio;
  const folded =
    figures.facing(p.id) === "down" ? (p.arms ?? []).filter(foldsIn) : [];
  if (!folded.length) return [];
  const scarf = picture(p, () => {
    figures.drawOnly(["scarf", "head"], { asPosed: true });
    studio.drawCell(p);
    figures.drawAgain();
  });
  const bent = folded.map((pose) => bendArm(studio, p, pose));
  return folded.map((pose, i) => {
    const alone = picture(p, () =>
      layArm(studio, arms, p, pose, { only: "forearm", crook: true }),
    );
    const lap = { arm: pose.arm, spots: 0, covered: 0 };
    for (const spot of spotsNear(bent[i], STEP * studio.sizeOf(p))) {
      const own = alone(spot);
      if (!own || !whole(spot) || own[3] < SOLID || scarf(spot)?.[3]) continue;
      // (What it sits behind may hide it.)
      if (spot.y >= (p.hiddenBelow ?? Infinity)) continue;
      if (bent.some((other, j) => j !== i && !farFrom(other, spot))) continue;
      lap.spots++;
      if (!showsBy(whole, spot, own, EDGE * studio.sizeOf(p))) lap.covered++;
    }
    return lap.covered > MEET ? lap : { ...lap, covered: 0 };
  });
}
