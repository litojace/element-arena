/** Somebody on stairs that go down behind a door's sill: the sill cuts off what
 *  of them is lower, and the dark down there lies on them. */
import { bendArm } from "../../../engine/arms";
import { FIGURE_MIDDLE, onSheet, SHEET } from "../cast/figure-sheet";
import type { DrawsOn } from "../cast/roof-actors";

/** The stairwell's dark (roof/stairs-down.ts). */
const DARK = "rgb(6, 4, 12)";

interface BehindSill {
  /** So much of them is under the sill's line, in heights from their feet. */
  hidden: number;
  /** How much of the dark is on them, 0 to 1. */
  dark?: number;
  /** How their picture is turned about its middle, in degrees: the sill stays
   *  level. */
  turned?: number;
  /** Further right than `from` it lies before the sill, on the floor there, so
   *  much lower than the sill's line. Both in heights, `from` from its own
   *  middle. */
  before?: { from: number; lower: number };
  /** What is further left is behind the wall beside the door: from its middle. */
  jamb?: number;
}
export const behindSill =
  ({ hidden, dark = 0, turned = 0, before, jamb }: BehindSill): DrawsOn =>
  ({ c, p }) => {
    const { width, height } = c.canvas,
      far = 2 * (width + height),
      up = (FIGURE_MIDDLE - hidden) * SHEET.dense,
      from = before ? before.from * SHEET.dense : far,
      lower = (before?.lower ?? 0) * SHEET.dense;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = dark;
    c.fillStyle = DARK;
    c.fillRect(0, 0, width, height);
    c.globalCompositeOperation = "destination-out";
    c.globalAlpha = 1;
    c.translate(p.x, p.y - FIGURE_MIDDLE * SHEET.dense);
    c.rotate((-turned * Math.PI) / 180);
    c.beginPath();
    c.moveTo(-far, up);
    c.lineTo(from - lower, up);
    c.lineTo(from + lower, up + lower);
    for (const [x, y] of [
      [far, up + lower],
      [far, far],
      [-far, far],
    ])
      c.lineTo(x, y);
    c.fill();
    if (jamb !== undefined)
      c.fillRect(jamb * SHEET.dense - far, -far, far, 2 * far);
    c.restore();
  };

/** A mitt on the sill: how far it is to the side, and up over its holder's
 *  feet, in heights. */
export interface MittAt {
  arm: "armL" | "armR";
  x: number;
  up: number;
}
/** Its forearms lie along the sill, out to both sides from under its chin: where
 *  shoulder and elbow are from a mitt, in heights. */
const SHOULDER = { in: 0.13, over: 0.02 } as const,
  ELBOW = { in: 0.07, over: 0.03 } as const;
export const mittsOnSill =
  (mitts: readonly MittAt[]): DrawsOn =>
  ({ c, studio, arms, p }) => {
    for (const { arm, x, up } of mitts) {
      const bent = bendArm(studio, p, { arm, bones: { upper: 90, fore: 150 } }),
        side = Math.sign(x),
        spot = (to: { in: number; over: number }) => {
          const [px, py] = onSheet({ x: x - side * to.in, up: up + to.over });
          return { x: px, y: py };
        };
      arms.draw(
        c,
        {
          ...bent,
          ...{ from: spot(SHOULDER), elbow: spot(ELBOW) },
          paw: spot({ in: 0, over: 0 }),
        },
        { at: bent.at, lean: bent.lean, lies: "across", bare: true },
      );
    }
  };
