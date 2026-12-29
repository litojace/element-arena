// Snoozaku as the moon that dozed off on duty: it was to guard people's dreams,
// fished them up in its hammock instead, and fell asleep over them.
import { shippedPage } from "../kit/shipped";
import type { SnoozakuDesign } from "../snoozaku/design";
import { moonPieces } from "./pieces";
import { moonStance } from "./stance";
import { standMoon } from "./stand";
import { storyStance } from "./story";

export const SNOOZAKU_MOON: SnoozakuDesign = {
  name: "moon",
  stand: (cue, facing, told) =>
    standMoon(told ? storyStance(cue, told) : moonStance(cue), facing),
  shade: true,
  ownGold: true,
  pieces: () => moonPieces(),
  picture: shippedPage("snoozaku-moon"),
};
