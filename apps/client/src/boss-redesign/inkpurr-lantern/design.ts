// Our own Inkpurr: the cat that swallowed one of the yard's lanterns.
import type { InkpurrDesign } from "../inkpurr/design";
import { shippedPage } from "../kit/shipped";
import { lanternBuild } from "./build";
import { lanternPieces } from "./pieces";

export const INKPURR_LANTERN: InkpurrDesign = {
  name: "lantern",
  build: lanternBuild,
  pieces: lanternPieces,
  picture: shippedPage("inkpurr-lantern"),
};
