import type { Facing } from "../animation/controller";
import type { Redesign } from "./registry";

/** What the rig's image of an arm lets a pose change. */
interface Limb {
  x: number;
  rotation: number;
  scaleY: number;
}
type Arms = Record<"armL" | "armR", Limb>;
const isLateral = (dir: Facing) => dir === "left" || dir === "right";

/** The game's arm pose, turned into what this design's limbs do with it. */
export function swingLimbs(
  { limbSwing, propArm }: Redesign,
  { armL, armR }: Arms,
  dir: Facing,
  casting: boolean,
) {
  if (!limbSwing) return;
  const lateral = isLateral(dir);
  armL.rotation = limbSwing(armL.rotation, { up: 1, casting, lateral });
  armR.rotation = limbSwing(armR.rotation, {
    up: lateral ? 1 : -1,
    casting,
    lateral,
  });
  if (lateral && propArm?.sideRange) {
    // The near arm swings back with a positive turn, and its prop comes up.
    const [down, up] = propArm.sideRange;
    const most = armR.rotation > 0 ? up : down;
    armR.rotation = most * Math.tanh(armR.rotation / most);
  }
}

/** Where a raised arm begins to reach, and where it reaches fully (radians). */
const REACH_FROM = 0.4,
  REACH_FULL = 1.5;
/**
 * A short arm that is raised reaches out past the big head: its shoulder
 * slides toward the body's edge and it grows to its full length. At rest it
 * is as it was drawn. `still` is an arm that holds something.
 */
export function reachLimbs(
  { armReach }: Redesign,
  { armL, armR }: Arms,
  dir: Facing,
  still?: "armR",
) {
  if (!armReach) return;
  const lateral = isLateral(dir);
  for (const [limb, out] of [
    [armL, -1],
    [armR, 1],
  ] as const) {
    if (still && limb === armR) continue;
    const raised = lateral ? Math.abs(limb.rotation) : -out * limb.rotation;
    const k = Math.min(
      1,
      Math.max(0, (raised - REACH_FROM) / (REACH_FULL - REACH_FROM)),
    );
    const eased = k * k * (3 - 2 * k);
    if (!lateral) limb.x += out * armReach.slide * eased;
    limb.scaleY *= 1 + (armReach.length - 1) * eased;
  }
}

/** A low tail swings down only as far as the floor, easing toward it. */
export function floorTail(
  { tailDrop }: Redesign,
  tail: Pick<Limb, "rotation">,
  dir: Facing,
) {
  if (!tailDrop) return;
  // From behind the tail lies on the other side: down is the other way.
  const down = dir === "up" ? -1 : 1;
  const turn = tail.rotation * down;
  if (turn > 0) tail.rotation = down * tailDrop * Math.tanh(turn / tailDrop);
}
