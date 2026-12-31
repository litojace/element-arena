// Direction A: today's snail, brought up to its painting. A shell of cut
// opal wound in gold, pearl skin fine as sugar, and a very pleased face.
import { shippedPage } from "../kit/shipped";
import { BUILD } from "./build";
import type { PrismellDesign } from "./design";
import { prismellPieces } from "./pieces";

export const PRISMELL_A: PrismellDesign = {
  name: "a",
  build: BUILD,
  pieces: prismellPieces,
  picture: shippedPage("prismell-a"),
};
