/**
 * What people hold at the Gladiators' Camp (chapter 1): `camp-whistle`, Coach
 * Cocoa's. The camp itself is modeled (scripts/comic-blender/camp).
 */
import { WHISTLE_SIZE, whistle } from "./camp-whistle";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

export const CAMP_SET = {
  id: "camp",
  pictures: {
    "camp-whistle": { ...WHISTLE_SIZE, scale: DEN_SCALE, paint: whistle },
  },
} satisfies ScenerySet;
