// An idea in the raid before it has a rig: its one painting from the front,
// in the place of the battle's body, whichever way it faces.
import { INKPURR_A } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintInkwell } from "./inkwell";
import { paintSwallowed } from "./swallowed";

/** The battle holds a body this far over the floor (HOVER in boss-inkpurr.ts). */
const HOVER = 94;
/** Of the size it is painted at. */
const SIZE = 0.9;
const standIn = (name: string, paint: (ctx: Ctx) => void): InkpurrDesign => ({
  name,
  build: { ...INKPURR_A.build, runs: undefined, joints: [], temper: undefined },
  pieces: () =>
    [0, 1, 2, 3, 4].map((v) => ({
      name: `body_${v}`,
      box: [-215, -200, 215, 190],
      q: 2,
      whole: true,
      paint(ctx: Ctx) {
        ctx.translate(0, HOVER);
        ctx.scale(SIZE, SIZE);
        paint(ctx);
      },
    })),
});
export const LANTERN_IDEA = standIn("lantern-idea", paintSwallowed);
export const INKWELL_IDEA = standIn("inkwell-idea", paintInkwell);
