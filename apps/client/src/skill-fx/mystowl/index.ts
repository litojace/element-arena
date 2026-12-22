import type { ChampionFx } from "../move";
import { hush } from "./hush";
import { mindDart } from "./mind-dart";
import { thirdEyeRay } from "./third-eye-ray";
import { wingCloak } from "./wing-cloak";

/** Mystowl: an owl's eyes and an owl's down. */
export const mystowlFx: ChampionFx = {
  "mind-dart": mindDart,
  "third-eye-ray": thirdEyeRay,
  hush,
  "wing-cloak": wingCloak,
};
