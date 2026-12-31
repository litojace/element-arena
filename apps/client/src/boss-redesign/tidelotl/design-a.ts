// Direction A: today's axolotl, brought up to its painting. Wet speckled
// skin, a pale chin in dappled light, long feathery gills and a leaf of a tail.
import { shippedPage } from "../kit/shipped";
import { BUILD } from "./build";
import type { TidelotlDesign } from "./design";
import { tidelotlPiecesOf } from "./pieces";

export const TIDELOTL_A: TidelotlDesign = {
  name: "a",
  build: BUILD,
  pieces: tidelotlPiecesOf,
  pictures: {
    raid: shippedPage("tidelotl-a-raid"),
    ascendant: shippedPage("tidelotl-a-ascendant"),
  },
};
