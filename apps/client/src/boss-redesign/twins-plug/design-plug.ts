// The Storm Twins as the owner chose them (docs/bosses-own-design/, sheet B):
// Fizz is a plug that can't wait, Crackle the outlet that has had enough.
import { shippedPage } from "../kit/shipped";
import type { TwinsDesign } from "../twins/design";
import { BUILD } from "./build";
import { RUBBER } from "./cords/rubber";
import { inHalves, plugPieces } from "./pieces";

export const TWINS_PLUG: TwinsDesign = {
  name: "plug",
  build: BUILD,
  pieces: () => plugPieces(inHalves(RUBBER)),
  picture: shippedPage("twins-plug"),
};
