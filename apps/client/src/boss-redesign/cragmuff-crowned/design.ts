// The crowned ram: it rammed a pillar of the coliseum so hard that the top
// broke off and stuck between its horns. It says it is a crown.
import type { CragmuffDesign } from "../cragmuff/design";
import { shippedPage } from "../kit/shipped";
import { CROWNED_BUILD } from "./build";
import { crownedPieces } from "./pieces";
import { storyPieces } from "./story-pieces";

export const CRAGMUFF_CROWNED: CragmuffDesign = {
  name: "crowned",
  build: CROWNED_BUILD,
  pieces: (look) =>
    look === "story" ? storyPieces(crownedPieces()) : crownedPieces(look),
  pictures: {
    raid: shippedPage("cragmuff-crowned-raid"),
    ascendant: shippedPage("cragmuff-crowned-ascendant"),
    story: shippedPage("cragmuff-crowned-story"),
  },
};
