// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { OWN_LOOKS } from "../own-ideas/stand-ins";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import { LUMIWICK_A } from "../../../apps/client/src/boss-redesign/lumiwick/design-a";
import { LUMIWICK_HAIRDO } from "../../../apps/client/src/boss-redesign/lumiwick-hairdo/design";
import { INKWELL_IDEA, LANTERN_IDEA } from "../inkpurr-ideas/stand-ins";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  // The first redesign of each: the one 2.0 draws, but for Lumiwick.
  a: { ...BOSSES_2_0, emberwing: LUMIWICK_A },
  ...OWN_LOOKS,
  // Inkpurr as we would draw it ourselves (inkpurr-ideas/).
  lantern: { gloomshade: LANTERN_IDEA },
  // Our own Lumiwick, the one 2.0 draws (docs/bosses-own-design/).
  hairdo: { emberwing: LUMIWICK_HAIRDO },
  well: { gloomshade: INKWELL_IDEA },
};
/**
 * Draw the bosses in this redesign (none: version 1's): from the drawings as they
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
