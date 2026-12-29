/** Voltkit as a round ball of static fur: the ball behind its rig, small bolts
 *  over it (props/static-fur.ts). In cm about its feet. */
import { drawStaticFur, drawStaticSnaps } from "../../../props/static-fur";
import type { DrawsOn } from "../cast/roof-actors";
import { penAt } from "./on-sheet";

const BALL = { x: 0, y: -52, rx: 46, ry: 47 } as const;
const SNAPS = [
  { x: -44, y: -78 },
  { x: 45, y: -70 },
  { x: 38, y: -22 },
] as const;
export const furBall =
  (t = 0.2, full = 1): DrawsOn =>
  ({ c, p }) => {
    c.save();
    penAt(c, p, { x: 0, up: 0 });
    drawStaticFur(c, t, BALL, full);
    c.restore();
  };
export const furSnaps =
  (t = 0.2): DrawsOn =>
  ({ c, p }) => {
    c.save();
    penAt(c, p, { x: 0, up: 0 });
    drawStaticSnaps(c, t, SNAPS, 0.8);
    c.restore();
  };
