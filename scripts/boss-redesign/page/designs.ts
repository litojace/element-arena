// The redesigns by the letter the owner knows them by.
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import {
  cragmuffIdea,
  snoozakuIdea,
  tidelotlIdea,
} from "../boss-ideas/stand-ins";
import { INKWELL_IDEA, LANTERN_IDEA } from "../inkpurr-ideas/stand-ins";

export const DESIGNS: Record<string, Partial<BossDesigns>> = {
  "": {},
  a: BOSSES_2_0,
  // Inkpurr as we would draw it ourselves (inkpurr-ideas/).
  lantern: { gloomshade: LANTERN_IDEA },
  well: { gloomshade: INKWELL_IDEA },
  // The other three's own ideas (boss-ideas/).
  crowned: { grumblecrag: cragmuffIdea("crowned") },
  unshorn: { grumblecrag: cragmuffIdea("unshorn") },
  mouthful: { tidewyrm: tidelotlIdea("mouthful") },
  quiff: { tidewyrm: tidelotlIdea("quiff") },
  bath: { tidewyrm: tidelotlIdea("bath") },
  diver: { tidewyrm: tidelotlIdea("diver") },
  alarm: { somnara: snoozakuIdea("alarm") },
  vacuum: { somnara: snoozakuIdea("vacuum") },
  bed: { somnara: snoozakuIdea("bed") },
  balloon: { somnara: snoozakuIdea("balloon") },
  burrito: { somnara: snoozakuIdea("burrito") },
  clam: { tidewyrm: tidelotlIdea("clam") },
  castle: { tidewyrm: tidelotlIdea("castle") },
  pillow: { somnara: snoozakuIdea("pillow") },
  moon: { somnara: snoozakuIdea("moon") },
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
