// Both ideas in the raid, before either has a rig.
import { INKPURR_A } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { onePicture } from "../one-picture";
import { paintInkwell } from "./inkwell";
import { paintSwallowed } from "./swallowed";

/** The battle holds a body this far over the floor (HOVER in boss-inkpurr.ts). */
const HOVER = 94;
const standIn = (name: string, paint: (ctx: Ctx) => void): InkpurrDesign => ({
  name,
  build: { ...INKPURR_A.build, runs: undefined, joints: [], temper: undefined },
  pieces: onePicture({
    paint,
    size: 0.9,
    floor: HOVER,
    box: [-215, -200, 215, 190],
  }),
});
export const LANTERN_IDEA = standIn("lantern-idea", paintSwallowed);
export const INKWELL_IDEA = standIn("inkwell-idea", paintInkwell);
