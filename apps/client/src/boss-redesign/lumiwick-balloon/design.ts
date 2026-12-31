// Lumiwick as the owner chose it (docs/bosses-own-design/lumiwick.md): a paper
// balloon that hung a brazier under itself so it need never land, and toasts
// marshmallows over it.
import { shippedPage } from "../kit/shipped";
import type { LumiwickDesign } from "../lumiwick/design";
import { BUILD } from "./build";
import { balloonPieces } from "./pieces";

export const LUMIWICK_BALLOON: LumiwickDesign = {
  name: "balloon",
  build: BUILD,
  pieces: balloonPieces,
  picture: shippedPage("lumiwick-balloon"),
};
