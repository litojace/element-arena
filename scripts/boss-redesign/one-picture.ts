// A body in the raid before it has a rig: one painting from the front, in the
// place of the battle's resting body, whichever way it faces.
import { canvas2d } from "../../apps/client/src/app/canvas2d";
import type { PieceSpec } from "../../apps/client/src/boss-redesign/kit/atlas";
import type { Ctx } from "../../apps/client/src/boss-redesign/kit/brush";

export interface OnePicture {
  paint: (ctx: Ctx) => void;
  /** Of the size it is painted at. */
  size: number;
  /** How far under the piece's own middle its floor lies. */
  floor: number;
  /** The room it takes, in the rig's units: left, top, right, bottom. */
  box: PieceSpec["box"];
  /** Pixels to a rig's unit (2 unless told). */
  q?: number;
  /** The pieces it stands in for, one name for each view: `body` is body_0…4. */
  as?: string[];
}
const sixOf = ({ a, b, c, d, e, f }: DOMMatrix) => [a, b, c, d, e, f] as const;
/** The same picture serves every view: painted once, then copied. */
/** Painted this much finer than its page, so its lines are smooth there. */
const FINER = 2;
function once({ paint, size, floor }: OnePicture) {
  let painted: HTMLCanvasElement | undefined;
  return (ctx: Ctx) => {
    const { width, height } = ctx.canvas;
    if (painted?.width !== width || painted.height !== height) {
      painted = document.createElement("canvas");
      painted.width = width;
      painted.height = height;
      const own = canvas2d(painted, "an idea's one picture");
      const fine = document.createElement("canvas");
      fine.width = width * FINER;
      fine.height = height * FINER;
      const big = canvas2d(fine, "an idea's one picture, finer");
      big.scale(FINER, FINER);
      big.transform(...sixOf(ctx.getTransform()));
      big.translate(0, floor);
      big.scale(size, size);
      paint(big);
      own.imageSmoothingQuality = "high";
      own.drawImage(fine, 0, 0, width, height);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(painted, 0, 0);
    ctx.restore();
  };
}
/** What such a design gives the battle for its pieces. */
export function onePicture(idea: OnePicture): () => PieceSpec[] {
  // Every look of the boss's shares it too.
  const picture = once(idea);
  return () =>
    (idea.as ?? ["body"]).flatMap((part) =>
      [0, 1, 2, 3, 4].map((v) => ({
        name: `${part}_${v}`,
        box: idea.box,
        q: idea.q ?? 2,
        whole: true,
        paint: picture,
      })),
    );
}
