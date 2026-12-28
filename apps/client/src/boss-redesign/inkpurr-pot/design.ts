// Our own Inkpurr: the cat in the ink pot.
import type { InkpurrDesign } from "../inkpurr/design";
import { shippedPage } from "../kit/shipped";
import { potBuild } from "./build";
import { potPieces } from "./pieces";

export const INKPURR_POT: InkpurrDesign = {
  name: "pot",
  build: potBuild,
  pieces: potPieces,
  picture: shippedPage("inkpurr-pot"),
};
