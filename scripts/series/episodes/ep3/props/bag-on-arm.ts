/** The bag of chestnuts, hugged to its side by one who stands facing us: its
 *  forearm lies round it. */
import { put, type Picture } from "../../../engine/paint";
import { layArm } from "../../../engine/lay-arm";
import type { ArmPart } from "../../../engine/arms";
import type { DrawsOn } from "../cast/roof-actors";
import { penAt } from "./on-sheet";

/** In cm from its feet, to that arm's side, and how large the drawing is
 *  there. */
const HUGGED = { aside: 13, up: 21, size: 0.62, turn: -6 } as const;
export const bagOnArm =
  (bag: Picture, which: ArmPart): DrawsOn =>
  ({ c, studio, arms, p }) => {
    c.save();
    const side = which === "armL" ? -1 : 1;
    penAt(c, p, { x: side * HUGGED.aside, up: HUGGED.up }, -side * HUGGED.turn);
    c.scale(HUGGED.size, HUGGED.size);
    put(c, bag);
    c.restore();
    for (const pose of p.arms ?? [])
      if (pose.arm === which)
        layArm(studio, arms, p, pose, { only: "forearm" });
  };
