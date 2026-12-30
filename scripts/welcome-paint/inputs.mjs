// What the welcome deck's pictures are painted from (docs/welcome-deck.md):
// its painters, its layout and the scenery brushes they borrow.
// tests/unit/welcome-deck.test.ts fails when they changed since the painting.
import { fileURLToPath } from "node:url";
import { hashOf, paintedFrom } from "../paint-inputs.mjs";
import { DEN_BRUSHES } from "../story-paint/inputs.mjs";

const DECK = "apps/client/src/welcome-deck/";
export const DECK_DIR = fileURLToPath(
  new URL(`../../${DECK}`, import.meta.url),
);
export const PAINTED_DIR = DECK_DIR + "painted/";

export const inputsHash = () =>
  hashOf(
    paintedFrom([`${DECK}paint/pictures.ts`], {
      follow: [DECK, "apps/client/src/story/comic/scenery/"],
      leaves: DEN_BRUSHES,
    }),
  );
