// Our own Prismell, the owner's pick: a shell of mirrors so dazzling that it
// wears sunglasses itself (docs/bosses-own-design/).
import { shippedPage } from "../kit/shipped";
import type { PrismellDesign } from "../prismell/design";
import { BUILD } from "./build";
import { discoPieces } from "./pieces";

export const PRISMELL_DISCO: PrismellDesign = {
  name: "disco",
  build: BUILD,
  pieces: discoPieces,
  picture: shippedPage("prismell-disco"),
};
