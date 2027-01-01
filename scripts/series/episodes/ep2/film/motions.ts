/** What moves in each shot, by its number. One that isn't here only lives. */
import type { Motion } from "./motion";
import { ANGRY_BUTTER_MOVES } from "./motions/angry-butter";
import { ARRIVING } from "./motions/arriving";
import { BUTTER_MOVES } from "./motions/butter";
import { CHASE_MOVES } from "./motions/chase";
import { PUSHING_MOVES } from "./motions/pushing";
import { INK_MOVES } from "./motions/ink";
import { LAST_DOOR_MOVES } from "./motions/last-door";
import { SHADOW_MOVES } from "./motions/shadow";
import { SMELLS_IT_MOVES } from "./motions/smells-it";
import { STILL_COUNTS_MOVES } from "./motions/still-counts";

export const MOTIONS: Readonly<Record<number, Motion>> = {
  ...ARRIVING,
  ...SHADOW_MOVES,
  ...LAST_DOOR_MOVES,
  ...ANGRY_BUTTER_MOVES,
  ...CHASE_MOVES,
  ...PUSHING_MOVES,
  ...STILL_COUNTS_MOVES,
  ...SMELLS_IT_MOVES,
  ...BUTTER_MOVES,
  ...INK_MOVES,
};
