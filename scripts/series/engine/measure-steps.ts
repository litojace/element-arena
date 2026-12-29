/** Where a figure's feet are on the ground, for check-steps.mts: measured on
 *  its legs as they are drawn, not taken from what its scene says of them. */
import { lowestOf } from "../props/foot";
import { ANKLE_FLAT, bendLeg, GROUND, legsOf } from "./legs";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";

/** This near the ground, in rig units, a foot is on it. */
const ON_GROUND = 0.45;

export interface Feet {
  who: string;
  /** In the place's units: how tall it is. */
  tall: number;
  x: number;
  y: number;
  /** On its own feet, on the ground: not hanging, tumbling, wound up, or out
   *  of sight behind something. */
  stands: boolean;
  /** A slide it means to make. */
  skids: boolean;
  /** On its way at a run, which its place in the air tells: a walk has none. */
  runs: boolean;
  /** On the rig's own two legs, or down on its seat: all of it is down,
   *  unless it hops. */
  whole: boolean;
  facing: string;
  /** Each leg its scene bends: where its foot is; whether it is flat on the
   *  ground, and whether it touches it at all, on its toes or its heel. */
  feet: {
    leg: string;
    x: number;
    y: number;
    down: boolean;
    touches: boolean;
  }[];
}
export function feetOf(studio: Studio, p: Placed): Feet {
  const size = studio.sizeOf(p),
    legs = p.sits ? [] : legsOf(p, studio.figures.facing(p.id));
  return {
    ...{ who: p.id, tall: p.tall, x: p.x, y: p.y },
    stands:
      !p.turn &&
      !p.clings &&
      !p.wound &&
      !p.overLid &&
      p.hiddenBelow === undefined,
    skids: !!p.skids,
    runs: p.rise !== undefined,
    facing: studio.figures.facing(p.id),
    whole: !legs.length && !((p.rise ?? 0) > ON_GROUND),
    feet: legs.map((pose) => {
      const { paw } = bendLeg(studio, p, pose),
        // (Over the ground right under it.)
        ankle = (paw.y - p.y) / size - (pose.slopes ?? 0),
        sole = ankle + lowestOf(pose.sole ?? 0) * BODY_ART_IN_RIG;
      return {
        leg: pose.leg,
        x: paw.x,
        y: paw.y,
        down: ankle >= ANKLE_FLAT - ON_GROUND,
        touches: sole >= GROUND - ON_GROUND,
      };
    }),
  };
}
