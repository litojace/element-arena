// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { PRISMELL_A } from "../../../apps/client/src/boss-redesign/prismell/design-a";
import { TWINS_A } from "../../../apps/client/src/boss-redesign/twins/design-a";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import { TIDELOTL_A } from "../../../apps/client/src/boss-redesign/tidelotl/design-a";
import { LUMIWICK_A } from "../../../apps/client/src/boss-redesign/lumiwick/design-a";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  // What the game draws now, whichever design each boss is on.
  "2.0": BOSSES_2_0,
  // The first 2.0 pictures; these four have designs of our own since.
  a: {
    ...BOSSES_2_0,
    tidewyrm: TIDELOTL_A,
    prismatail: PRISMELL_A,
    emberwing: LUMIWICK_A,
    "storm-twins": TWINS_A,
  },
  // Prismell as the mirror ball (docs/bosses-own-design/prismell.md).
  disco: { prismatail: BOSSES_2_0.prismatail },
  // Lumiwick as the lantern that combs its fire (docs/bosses-own-design/lumiwick.md).
  hairdo: { emberwing: BOSSES_2_0.emberwing },
  // Tidelotl as the crab king in a sandcastle (docs/bosses-own-design/).
  castle: { tidewyrm: BOSSES_2_0.tidewyrm },
  // The twins as the plug and its outlet (docs/bosses-own-design/storm-twins.md).
  plug: { "storm-twins": BOSSES_2_0["storm-twins"] },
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
