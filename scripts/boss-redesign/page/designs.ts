// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { CRAGMUFF_A } from "../../../apps/client/src/boss-redesign/cragmuff/design-a";
import { CRAGMUFF_B } from "../../../apps/client/src/boss-redesign/cragmuff/design-b";
import { INKPURR_A } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";

import { INKPURR_B } from "../../../apps/client/src/boss-redesign/inkpurr/design-b";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  a: { grumblecrag: CRAGMUFF_A, gloomshade: INKPURR_A },
  b: { grumblecrag: CRAGMUFF_B, gloomshade: INKPURR_B },
};
/** Draw the bosses in this redesign (none: today's). */
export function showDesign(look = "") {
  const designs = DESIGNS[look];
  if (!designs) throw Error(`no boss redesign "${look}"`);
  useBossRedesign("grumblecrag", designs.grumblecrag ?? null);
  useBossRedesign("gloomshade", designs.gloomshade ?? null);
}
