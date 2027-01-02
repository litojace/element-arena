/** The scenery shots, in the film's order. */
import { FIVE_SHADOWS } from "./five-shadows";
import { NAME_CARD } from "./name-card";
import { THE_NIGHT_PASSES } from "./night-passes";
import { BY_THE_TOWER } from "../plan/climb";
import type { Scenery } from "./scenery";
import { THE_WHOLE_TOWER } from "./whole-tower";

export const SCENERY: readonly Scenery[] = [
  NAME_CARD,
  ...(BY_THE_TOWER ? [THE_WHOLE_TOWER] : []),
  FIVE_SHADOWS,
  THE_NIGHT_PASSES,
];
