/** Somebody on stairs that go down behind a door's sill: the sill cuts off what
 *  of them is lower, and the dark down there lies on them. */
import { bendArm } from "../../../engine/arms";
import { onSheet, SHEET } from "../cast/figure-sheet";
import type { DrawsOn } from "../cast/roof-actors";

/** The stairwell's dark (roof/stairs-down.ts). */
const DARK = "rgb(6, 4, 12)";

/** `hidden`: so much of them is under the sill's line, in heights from their
 *  feet; `dark`: how much of the dark is on them, 0 to 1. */
export const behindSill =
  ({ hidden, dark }: { hidden: number; dark: number }): DrawsOn =>
  ({ c, p }) => {
    const { width, height } = c.canvas,
      line = p.y - hidden * SHEET.dense;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = dark;
    c.fillStyle = DARK;
    c.fillRect(0, 0, width, height);
    c.globalCompositeOperation = "destination-out";
    c.globalAlpha = 1;
    c.fillRect(0, line, width, height - line);
    c.restore();
  };

/** A mitt on the sill: how far it is to the side, and up over its holder's
 *  feet, in heights. */
export interface MittAt {
  arm: "armL" | "armR";
  x: number;
  up: number;
}
/** From their elbows, down beside the steps, to the sill: before its face. (Its
 *  own shoulders are too low behind the sill to be told from here.) */
const ELBOW = { aside: 0.05, down: 0.24 } as const;
export const mittsOnSill =
  (mitts: readonly MittAt[]): DrawsOn =>
  ({ c, studio, arms, p }) => {
    for (const { arm, x, up } of mitts) {
      const bent = bendArm(studio, p, { arm, bones: { upper: 90, fore: 150 } }),
        spot = (x: number, up: number) => {
          const [px, py] = onSheet({ x, up });
          return { x: px, y: py };
        },
        out = Math.sign(x) * ELBOW.aside;
      arms.draw(
        c,
        {
          ...bent,
          from: spot(x + out, up - 2 * ELBOW.down),
          elbow: spot(x + out, up - ELBOW.down),
          paw: spot(x, up),
        },
        { at: bent.at, lean: bent.lean, lies: "across", bare: true },
      );
    }
  };
