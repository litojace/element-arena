/** Every fish's drawing, by id: all of PLAZA_FISH, no more and no fewer
 * (tests/unit/plaza-fishing.test.ts). The first pond's are in pond-*.ts. */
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
