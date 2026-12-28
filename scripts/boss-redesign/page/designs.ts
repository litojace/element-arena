// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { PRISMELL_A } from "../../../apps/client/src/boss-redesign/prismell/design-a";
import { TWINS_A } from "../../../apps/client/src/boss-redesign/twins/design-a";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import { INKPURR_A } from "../../../apps/client/src/boss-redesign/inkpurr/design-a";
import { CRAGMUFF_CROWNED } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { TIDELOTL_A } from "../../../apps/client/src/boss-redesign/tidelotl/design-a";
import { SNOOZAKU_A } from "../../../apps/client/src/boss-redesign/snoozaku/design-a";
import { LUMIWICK_A } from "../../../apps/client/src/boss-redesign/lumiwick/design-a";
import { TWINS_PLUG } from "../../../apps/client/src/boss-redesign/twins-plug/design-plug";
import { TWINS_UMBRELLA } from "../../../apps/client/src/boss-redesign/twins-umbrella/design-umbrella";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  // What the game draws now, whichever design each boss is on.
  "2.0": BOSSES_2_0,
  // The first 2.0 pictures; these four and Cragmuff have designs of our
  // own since (Cragmuff's first is gone from the code).
  a: {
    ...BOSSES_2_0,
    gloomshade: INKPURR_A,
    tidewyrm: TIDELOTL_A,
    somnara: SNOOZAKU_A,
    prismatail: PRISMELL_A,
    emberwing: LUMIWICK_A,
    "storm-twins": TWINS_A,
  },
  // Cragmuff in the pillar he broke (docs/bosses-own-design/README.md).
  crowned: { grumblecrag: CRAGMUFF_CROWNED },
  // Prismell as the mirror ball (docs/bosses-own-design/prismell.md).
  disco: { prismatail: BOSSES_2_0.prismatail },
  // Inkpurr in its ink pot (docs/inkpurr-own-design/).
  pot: { gloomshade: BOSSES_2_0.gloomshade },
  // Lumiwick as the balloon that toasts marshmallows (docs/bosses-own-design/lumiwick.md).
  balloon: { emberwing: BOSSES_2_0.emberwing },
  // Tidelotl as the crab king in a sandcastle (docs/bosses-own-design/).
  castle: { tidewyrm: BOSSES_2_0.tidewyrm },
  // Snoozaku as the moon asleep on its cloud (docs/bosses-own-design/README.md).
  moon: { somnara: BOSSES_2_0.somnara },
  // The twins as the plug and its outlet (docs/bosses-own-design/storm-twins.md).
  plug: { "storm-twins": TWINS_PLUG },
  // The twins as two living umbrellas (docs/bosses-own-design/README.md, B).
  umbrella: { ...BOSSES_2_0, "storm-twins": TWINS_UMBRELLA },
};
/**
 * Draw the bosses in this redesign (none: version 1's): from the drawings as they
 * are now, or `shipped`, from the pictures last made of them ("a@shipped" asks
 * for those by name: a page painted anew takes minutes for a modeled boss).
 */
export function showDesign(asked = "", shipped = asked.endsWith("@shipped")) {
  const look = asked.replace("@shipped", ""),
    designs = DESIGNS[look];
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
