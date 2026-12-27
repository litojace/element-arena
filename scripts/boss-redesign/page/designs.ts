// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import { CRAGMUFF_A } from "../../../apps/client/src/boss-redesign/cragmuff/design-a";
import { CRAGMUFF_CROWNED } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import {
  cragmuffIdea,
  snoozakuIdea,
  tidelotlIdea,
} from "../boss-ideas/stand-ins";
import { INKWELL_IDEA, LANTERN_IDEA } from "../inkpurr-ideas/stand-ins";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  // Cragmuff's first 2.0 design, that the crowned one came after.
  a: { ...BOSSES_2_0, grumblecrag: CRAGMUFF_A },
  // Inkpurr as we would draw it ourselves (inkpurr-ideas/).
  lantern: { gloomshade: LANTERN_IDEA },
  well: { gloomshade: INKWELL_IDEA },
  // The other three's own ideas (boss-ideas/).
  crowned: { grumblecrag: CRAGMUFF_CROWNED },
  unshorn: { grumblecrag: cragmuffIdea("unshorn") },
  mouthful: { tidewyrm: tidelotlIdea("mouthful") },
  quiff: { tidewyrm: tidelotlIdea("quiff") },
  balloon: { somnara: snoozakuIdea("balloon") },
  blanket: { somnara: snoozakuIdea("blanket") },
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
