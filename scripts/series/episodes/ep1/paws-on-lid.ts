/**
 * Where Voltkit's paws lie on the lid, in every shot of a scene: one spot each,
 * measured on the box, between its two ropes, under its own shoulders and on the
 * lid's back half: from behind the box it reaches no further (measured on the
 * puppet). The box is turned another way at
 * the door than on the table, so each has its own two. An arm that gestures
 * leaves its spot and comes back to it.
 */
import { both, FRONT, onLid, resting } from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import type { Point } from "../../engine/perspective";
import type { Bones } from "../../engine/skeleton";
import { farEdge, spotOnLid } from "../../props/box-panels";
import type { BoxView } from "../../props/box-view";

/** Across the lid from its middle, and toward its label, in the box's units. */
export const PAWS_ON_LID = {
  door: { left: [-29, -12], right: [22, -12] },
  table: { left: [-20, -5], right: [24, -5] },
} as const satisfies Record<string, { left: Point; right: Point }>;

/** Where they take hold of it to lift: over its two side edges, at the back. */
export const LIFTS_BY = { left: [-46, 4], right: [41, 4] } as const;

/** What an arm does off the lid, and how far off it is, 0 to 1. */
export interface OffLid {
  to: Bones;
  much: number;
}
export function pawsOnLid(
  box: { x: number; y: number },
  view: BoxView,
  { left, right }: { left: Point; right: Point },
) {
  const edge = farEdge(box, view),
    spots = [left, right].map((it) => spotOnLid(box, view, it));
  return (...off: readonly [OffLid?, OffLid?]): ArmPose[] =>
    both(FRONT.lid).map((pose, i) => {
      const { to = FRONT.lid, much = 0 } = off[i] ?? {};
      return onLid(resting({ ...pose, bones: to }, spots[i], 1 - much), edge);
    });
}
