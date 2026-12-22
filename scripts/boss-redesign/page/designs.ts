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
/**
 * Draw the bosses in this redesign (none: today's): from the drawings as they
 * are now, or `shipped`, from the pictures last made of them.
 */
export function showDesign(look = "", shipped = false) {
  const designs = DESIGNS[look];
  if (!designs) throw Error(`no boss redesign "${look}"`);
  const { grumblecrag, gloomshade } = designs;
  useBossRedesign(
    "grumblecrag",
    grumblecrag
      ? { ...grumblecrag, pictures: shipped ? grumblecrag.pictures : {} }
      : null,
  );
  useBossRedesign(
    "gloomshade",
    gloomshade
      ? { ...gloomshade, picture: shipped ? gloomshade.picture : undefined }
      : null,
  );
}
