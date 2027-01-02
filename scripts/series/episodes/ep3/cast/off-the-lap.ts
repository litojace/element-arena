/** The arms of one who sits facing us in a coat, on their way off its lap. The
 *  engine puts a forearm under the torso as soon as it is turned in no more
 *  (engine/skeleton.ts), and a coat is wider than that torso: paws that lay on
 *  the feet were gone from one picture to the next. Here they stay before the
 *  coat all the way out past its edge. */
import type { ArmPose } from "../../../engine/arms";
import { liesBefore } from "../../../engine/skeleton";

export const offTheLap = (arms: readonly ArmPose[]): ArmPose[] =>
  arms.map((pose) =>
    pose.bones && liesBefore(pose.bones) ? pose : { ...pose, layer: "over" },
  );
