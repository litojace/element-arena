/** What of a figure is on the floor just now: the sole of each foot, its seat,
 *  the mitts that carry it. For check-breath.mts. */
import { bendLeg, GROUND, LEG, legsOf } from "../../../engine/legs";
import type { Placed } from "../../../engine/stage";
import { RIG_TALL, type Studio } from "../../../engine/studio";
import { bendArm, type Point } from "../../../engine/arms";

/** In rig units from its figure's foot, on its own sheet. */
export interface Resting extends Point {
  spot: string;
}
/** An ankle, or a sole, this near the ground is on it. */
const NEAR_GROUND = 4;

export function whatRests(
  studio: Studio,
  p: Placed,
  /** It lies: its mitts carry it. */
  lies = false,
): Resting[] {
  const { figures } = studio,
    size = p.tall / RIG_TALL,
    onIt = ({ x, y }: Point): Point => ({
      x: (x - p.x) / size,
      y: (y - p.y) / size,
    }),
    built = legsOf(p, figures.facing(p.id)),
    legs = built.length
      ? built.map((pose) => ({
          ...{ spot: pose.leg, down: true },
          ...onIt(bendLeg(studio, p, pose).paw),
        }))
      : (["legL", "legR"] as const).map((leg) => {
          const sole = figures.downFrom(p.id, leg, LEG.long);
          return {
            ...{ spot: leg, down: sole.y > GROUND - NEAR_GROUND },
            ...sole,
          };
        });
  return [
    ...legs
      .filter(({ down }) => down)
      .map(({ spot, x, y }) => ({ spot, x, y })),
    ...(p.sits ? [{ spot: "seat", ...figures.torso(p.id).bottom }] : []),
    ...(lies
      ? (p.arms ?? []).map((pose) => ({
          spot: `${pose.arm}'s mitt`,
          ...onIt(bendArm(studio, p, pose).paw),
        }))
      : []),
  ];
}
