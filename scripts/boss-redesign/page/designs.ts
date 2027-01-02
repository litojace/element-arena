// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import { CRAGMUFF_CROWNED } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { TWINS_UMBRELLA } from "../../../apps/client/src/boss-redesign/twins-umbrella/design-umbrella";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  // What the game draws now, whichever design each boss is on.
  "2.0": BOSSES_2_0,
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
  // The twins as two living umbrellas (docs/bosses-own-design/README.md, B).
  umbrella: { ...BOSSES_2_0, "storm-twins": TWINS_UMBRELLA },
};
/**
 * Draw the bosses in this redesign (none: version 1's): from the drawings as they
 * are now, or `shipped`, from the pictures last made of them ("moon@shipped" asks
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
