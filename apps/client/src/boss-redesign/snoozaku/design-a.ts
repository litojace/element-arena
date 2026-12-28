// Direction A: today's baku, brought up to its painting. Short fur in the
// morning sun, plump sleepy lids, a knit cap on a twist of wool.
import { shippedPage } from "../kit/shipped";
import { BUILD } from "./build";
import type { SnoozakuDesign } from "./design";
import { snoozakuPieces } from "./pieces";
import type { SnoozakuBuild } from "./skeleton";

export const SNOOZAKU_A: SnoozakuDesign & { build: SnoozakuBuild } = {
  name: "a",
  build: BUILD,
  pieces: snoozakuPieces,
  picture: shippedPage("snoozaku-a"),
};
