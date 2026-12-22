// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { CRAGMUFF_A } from "../../../apps/client/src/boss-redesign/cragmuff/design-a";
import { TIDELOTL_A } from "../../../apps/client/src/boss-redesign/tidelotl/design-a";
import { SNOOZAKU_A } from "../../../apps/client/src/boss-redesign/snoozaku/design-a";
import { TWINS_A } from "../../../apps/client/src/boss-redesign/twins/design-a";
import { LUMIWICK_A } from "../../../apps/client/src/boss-redesign/lumiwick/design-a";
import { PRISMELL_A } from "../../../apps/client/src/boss-redesign/prismell/design-a";
import { INKPURR_PAW } from "../../../apps/client/src/boss-redesign/inkpurr/design-paw";
import { INKPURR_A } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  a: {
    grumblecrag: CRAGMUFF_A,
    tidewyrm: TIDELOTL_A,
    gloomshade: INKPURR_A,
    somnara: SNOOZAKU_A,
    prismatail: PRISMELL_A,
    emberwing: LUMIWICK_A,
    "storm-twins": TWINS_A,
  },
  // Inkpurr with a forearm behind its near paw: proposed, not chosen.
  paw: { gloomshade: INKPURR_PAW },
};
/**
 * Draw the bosses in this redesign (none: today's): from the drawings as they
 * are now, or `shipped`, from the pictures last made of them.
 */
export function showDesign(look = "", shipped = false) {
  const designs = DESIGNS[look];
  if (!designs) throw Error(`no boss redesign "${look}"`);
  const {
    grumblecrag,
    tidewyrm,
    gloomshade,
    somnara,
    prismatail,
    emberwing,
    "storm-twins": twins,
  } = designs;
  useBossRedesign(
    "grumblecrag",
    grumblecrag
      ? { ...grumblecrag, pictures: shipped ? grumblecrag.pictures : {} }
      : null,
  );
  useBossRedesign(
    "tidewyrm",
    tidewyrm
      ? { ...tidewyrm, pictures: shipped ? tidewyrm.pictures : {} }
      : null,
  );
  useBossRedesign(
    "gloomshade",
    gloomshade
      ? { ...gloomshade, picture: shipped ? gloomshade.picture : undefined }
      : null,
  );
  useBossRedesign(
    "somnara",
    somnara
      ? { ...somnara, picture: shipped ? somnara.picture : undefined }
      : null,
  );
  useBossRedesign(
    "prismatail",
    prismatail
      ? { ...prismatail, picture: shipped ? prismatail.picture : undefined }
      : null,
  );
  useBossRedesign(
    "emberwing",
    emberwing
      ? { ...emberwing, picture: shipped ? emberwing.picture : undefined }
      : null,
  );
  useBossRedesign(
    "storm-twins",
    twins ? { ...twins, picture: shipped ? twins.picture : undefined } : null,
  );
}
