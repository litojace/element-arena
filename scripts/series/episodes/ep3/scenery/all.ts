/** The scenery shots, in the film's order. */
import { FIVE_SHADOWS } from "./five-shadows";
import { NAME_CARD } from "./name-card";
import { FORTY_FLOORS } from "./forty-floors";
import { THE_NIGHT_PASSES } from "./night-passes";
import type { Scenery } from "./scenery";

export const SCENERY: readonly Scenery[] = [
  NAME_CARD,
  FORTY_FLOORS,
  FIVE_SHADOWS,
  THE_NIGHT_PASSES,
];
