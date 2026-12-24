// Direction A: today's sky lantern, brought up to its painting. Crumpled paper
// lit by the fire in it, a gold crown for its flame, long gilt ribbons.
import { shippedPage } from "../kit/shipped";
import { BUILD } from "./build";
import type { LumiwickDesign } from "./design";
import { lumiwickPieces } from "./pieces";

export const LUMIWICK_A: LumiwickDesign = {
  name: "a",
  build: BUILD,
  pieces: lumiwickPieces,
  picture: shippedPage("lumiwick-a"),
};
