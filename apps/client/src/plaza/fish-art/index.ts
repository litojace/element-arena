/** The drawings of the fish that have one of their own, by id: every fish of
 * PLAZA_FISH with a `since` (tests/unit/plaza-fishing.test.ts). */
import { COMMON } from "./common";
import { type FishDrawing } from "./kit";
import { LEGENDARY } from "./legendary";
import { POND_COMMON } from "./pond-common";
import { POND_LEGENDARY } from "./pond-legendary";
import { POND_RARE } from "./pond-rare";
import { POND_UNCOMMON } from "./pond-uncommon";
import { RARE } from "./rare";
import { UNCOMMON } from "./uncommon";

export const FISH_DRAWINGS: Readonly<Record<string, FishDrawing>> = {
  ...COMMON,
  ...UNCOMMON,
  ...RARE,
  ...LEGENDARY,
  ...POND_COMMON,
  ...POND_UNCOMMON,
  ...POND_RARE,
  ...POND_LEGENDARY,
};
