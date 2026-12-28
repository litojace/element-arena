// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { PRISMELL_A } from "../../../apps/client/src/boss-redesign/prismell/design-a";
import { TWINS_A } from "../../../apps/client/src/boss-redesign/twins/design-a";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import { CRAGMUFF_CROWNED } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { LUMIWICK_A } from "../../../apps/client/src/boss-redesign/lumiwick/design-a";
import { snoozakuIdea, tidelotlIdea, twinsIdea } from "../boss-ideas/stand-ins";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  // What the game draws now, whichever design each boss is on.
  "2.0": BOSSES_2_0,
  // The first 2.0 pictures; these three and Cragmuff have designs of our
  // own since (Cragmuff's first is gone from the code).
  a: {
    ...BOSSES_2_0,
    prismatail: PRISMELL_A,
    emberwing: LUMIWICK_A,
    "storm-twins": TWINS_A,
  },
  // Cragmuff in the pillar he broke (docs/bosses-own-design/README.md).
  crowned: { grumblecrag: CRAGMUFF_CROWNED },
  // Prismell as the mirror ball (docs/bosses-own-design/prismell.md).
  disco: { prismatail: BOSSES_2_0.prismatail },
  // Lumiwick as the lantern that combs its fire (docs/bosses-own-design/lumiwick.md).
  hairdo: { emberwing: BOSSES_2_0.emberwing },
  // The twins as the plug and its outlet (docs/bosses-own-design/storm-twins.md).
  plug: { "storm-twins": BOSSES_2_0["storm-twins"] },
  // The bosses' own ideas, one picture each (boss-ideas/).
  mouthful: { tidewyrm: tidelotlIdea("mouthful") },
  quiff: { tidewyrm: tidelotlIdea("quiff") },
  bath: { tidewyrm: tidelotlIdea("bath") },
  diver: { tidewyrm: tidelotlIdea("diver") },
  clam: { tidewyrm: tidelotlIdea("clam") },
  castle: { tidewyrm: tidelotlIdea("castle") },
  alarm: { somnara: snoozakuIdea("alarm") },
  vacuum: { somnara: snoozakuIdea("vacuum") },
  bed: { somnara: snoozakuIdea("bed") },
  balloon: { somnara: snoozakuIdea("balloon") },
  burrito: { somnara: snoozakuIdea("burrito") },
  pillow: { somnara: snoozakuIdea("pillow") },
  moon: { somnara: snoozakuIdea("moon") },
  sheep: { "storm-twins": twinsIdea("sheep") },
  umbrella: { "storm-twins": twinsIdea("umbrella") },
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
