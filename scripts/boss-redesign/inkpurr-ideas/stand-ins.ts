// An idea in the raid before it has a rig: its one painting from the front,
// in the place of the battle's body, whichever way it faces.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import { INKPURR_A } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintInkwell } from "./inkwell";
import { paintSwallowed } from "./swallowed";

/** The battle holds a body this far over the floor (HOVER in boss-inkpurr.ts). */
const HOVER = 94;
/** Of the size it is painted at. */
const SIZE = 0.9;
/** The same picture serves every view: painted once, then copied. */
function once(paint: (ctx: Ctx) => void) {
  let painted: HTMLCanvasElement | undefined;
  return (ctx: Ctx) => {
    const { width, height } = ctx.canvas;
    if (painted?.width !== width || painted.height !== height) {
      painted = document.createElement("canvas");
      painted.width = width;
      painted.height = height;
      const own = canvas2d(painted, "an idea's one picture");
      own.setTransform(ctx.getTransform());
      own.translate(0, HOVER);
      own.scale(SIZE, SIZE);
      paint(own);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(painted, 0, 0);
    ctx.restore();
  };
}
const standIn = (name: string, paint: (ctx: Ctx) => void): InkpurrDesign => ({
  name,
  build: { ...INKPURR_A.build, runs: undefined, joints: [], temper: undefined },
  pieces: () => {
    const picture = once(paint);
    return [0, 1, 2, 3, 4].map((v) => ({
      name: `body_${v}`,
      box: [-215, -200, 215, 190],
      q: 2,
      whole: true,
      paint: picture,
    }));
  },
});
export const LANTERN_IDEA = standIn("lantern-idea", paintSwallowed);
export const INKWELL_IDEA = standIn("inkwell-idea", paintInkwell);
