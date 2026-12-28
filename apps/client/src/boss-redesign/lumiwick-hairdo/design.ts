// Lumiwick as we drew it ourselves (docs/bosses-own-design/lumiwick-beside-today.webp):
// a paper lantern that burned through its own roof, thinks the fire is a
// hairdo and won't stop combing it.
import { shippedPage } from "../kit/shipped";
import type { LumiwickDesign } from "../lumiwick/design";
import { BUILD } from "./build";
import { hairdoPieces } from "./pieces";

export const LUMIWICK_HAIRDO: LumiwickDesign = {
  name: "hairdo",
  build: BUILD,
  pieces: hairdoPieces,
  picture: shippedPage("lumiwick-hairdo"),
};
