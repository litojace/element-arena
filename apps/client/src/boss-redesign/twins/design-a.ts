// Direction A: today's jellyfish-clouds, brought up to their painting. Clear
// jelly with lightning in it, scalloped bells, whipped clouds on their heads.
import { shippedPage } from "../kit/shipped";
import { BUILD } from "./build";
import type { TwinsDesign } from "./design";
import { twinPieces } from "./pieces";

export const TWINS_A: TwinsDesign = {
  name: "a",
  build: BUILD,
  pieces: twinPieces,
  picture: shippedPage("twins-a"),
};
