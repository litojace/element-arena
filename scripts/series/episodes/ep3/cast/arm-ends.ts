/**
 * Whether an arm that lies over something ends there, in sight: its forearm is
 * drawn before a box and its upper arm behind it, so a round end shows where
 * the arm should run on into its body. (check-roots.mts asks only whether the
 * shoulder is on the torso or hidden: behind a box it is hidden.)
 */
import {
  bendArm,
  type ArmPart,
  type BentArm,
  type Point,
} from "../../../engine/arms";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import { endsInSight, type Shown } from "./ends-in-sight";

/** The spots looked at from the elbow to the shoulder are so far apart, in
 *  the arm's widths. */
const STEP = 0.05;
/** How far off a color may be where nothing has changed. */
const SAME = 24;
/** A spot this opaque, of 255, has something in it. */
const SEEN = 128;

/** From the elbow to the shoulder. */
function spotsOf({ elbow, from, wide }: BentArm): Point[] {
  const [x, y] = [from.x - elbow.x, from.y - elbow.y],
    long = Math.hypot(x, y);
  return Array.from(
    { length: Math.floor(long / (wide * STEP)) + 1 },
    (_, i) => {
      const along = (i * wide * STEP) / long;
      return { x: elbow.x + x * along, y: elbow.y + y * along };
    },
  );
}
/** Which of somebody's arms end in sight. On a clear sheet, `draw` draws it
 *  with what it holds, `alone` without, as the studio is now. */
export function armsThatEnd(
  studio: Studio,
  p: Placed,
  { draw, alone }: { draw: () => void; alone: () => void },
) {
  const { c, canvas } = studio;
  const picture = (paint: () => void) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    paint();
    return c.getImageData(0, 0, canvas.width, canvas.height).data;
  };
  const without = (arm: ArmPart, paint: () => void) => {
    studio.leftOut = { who: p.id, arm };
    try {
      return picture(paint);
    } finally {
      studio.leftOut = undefined;
    }
  };
  const all = picture(draw);
  const differs = (a: typeof all, b: typeof all, at: number) =>
    [0, 1, 2, 3].some((k) => Math.abs(a[at + k] - b[at + k]) > SAME);
  return (p.arms ?? [])
    .filter((pose) => {
      const bare = without(pose.arm, draw),
        itself = without(pose.arm, alone);
      return endsInSight(
        spotsOf(bendArm(studio, p, pose)).map(({ x, y }): Shown => {
          const at = (Math.round(y) * canvas.width + Math.round(x)) * 4;
          const onBox = differs(bare, itself, at);
          if (differs(all, bare, at)) return onBox ? "arm over box" : "arm";
          if (onBox) return "box";
          return itself[at + 3] < SEEN ? "air" : "body";
        }),
      );
    })
    .map(({ arm }) => `${p.id}'s ${arm} ends in sight, away from its body`);
}
